# 07 · Deploy e operação

## Ambientes

| Ambiente | Para quê | Banco | Observações |
|---|---|---|---|
| Local | Desenvolvimento | MongoDB em memória (testes) ou banco de desenvolvimento no Atlas | `.env.local`, nunca versionado |
| Preview | Um por PR (Vercel) | Banco **de desenvolvimento** separado | Nunca aponta para o banco de produção |
| Produção | Site público | Banco de produção | Variáveis só no painel do provedor |

Regra: **bancos distintos** por ambiente (usuários e senhas diferentes). O ambiente de preview não tem acesso ao banco de produção.

## Variáveis de ambiente (nomes; valores nunca no repositório)

| Variável | Uso |
|---|---|
| `MONGODB_URI` | String de conexão do Atlas (por ambiente) |
| `MONGODB_BACKUP_URI` | String de conexão somente leitura do Atlas (usada pelo job semanal de backup) |
| `BACKUP_ENCRYPTION_KEY` | Frase-chave (≥ 16 caracteres) para criptografia AES-256-GCM dos backups |
| `AUTH_SECRET` (ou equivalente da biblioteca escolhida) | Segredo de sessão; diferente por ambiente |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth do Google (um cliente por ambiente, com URIs de redirecionamento corretas) |
| `ADMIN_EMAILS` | E-mails que podem criar o primeiro admin (lista separada por vírgula) |
| `NEXT_PUBLIC_SITE_URL` | URL canônica do site |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Upload de imagens |
| `REVALIDATE_SECRET` | Se houver revalidação por rota autenticada |
| `SENTRY_DSN` (opcional) | Monitoramento de erros |
| `E2E_FAKE_AUTH` | **Somente teste.** Ligar provedor simulado; o app recusa iniciar com ela ativa em produção |

Toda variável nova entra em `.env.example`, em `src/lib/env.ts` e nesta tabela.

## CI (GitHub Actions)

Em todo PR e na branch principal:

1. Instalar com cache do pnpm (lockfile congelado).
2. `pnpm lint` · `pnpm typecheck`.
3. `pnpm test` (unitário, integração, contraste), também com `TZ=UTC` e `TZ=America/Sao_Paulo` para os testes de domínio.
4. `pnpm build`.
5. `pnpm test:e2e` com Playwright (relógio fixado, autenticação simulada, serviços externos simulados) e axe.
6. `pnpm audit` (falha em vulnerabilidade alta ou crítica sem exceção documentada).
7. Lighthouse CI na branch principal.

Branch principal protegida: PR obrigatório, CI verde, sem push direto. Deploy de produção acontece a partir da branch principal.

## MongoDB Atlas

- Cluster gratuito; região mais próxima disponível.
- Usuário de aplicação com privilégio **apenas** de leitura e escrita no banco do projeto. Um usuário separado, com privilégio de leitura, para backup.
- Acesso de rede: a hospedagem serverless não tem IP fixo no plano gratuito, então a lista de IPs costuma precisar liberar `0.0.0.0/0`. Isso é aceitável **somente** com senha longa e aleatória, usuário de menor privilégio e TLS. Registrar essa escolha em ADR e revisar se houver opção de IP fixo.
- Alertas: tamanho de armazenamento (aviso em 70%), conexões altas e indisponibilidade, enviados a pelo menos dois e-mails.
- O plano gratuito não aumenta o armazenamento sozinho e **não** deve ser tratado como backup.

## Backup e restauração (tarefa E10-4)

- **Rotina:** job agendado (GitHub Actions `schedule`, semanal no mínimo, diário se couber) executa `mongodump` com o usuário de leitura, **criptografa** o arquivo (por exemplo `age` ou `gpg` com chave pública) e envia a um armazenamento privado. Artifacts do GitHub têm retenção limitada; se usá-los, documentar o prazo e fazer cópia periódica fora do GitHub.
- **Retenção:** manter ao menos as últimas 8 cópias semanais.
- **Conteúdo do backup:** inclui e-mails de usuários do painel; tratar como dado pessoal (criptografado, acesso restrito).
- **Teste de restauração:** a cada semestre e antes do go-live, restaurar em banco de teste e validar contagens e uma página de cada tipo. Registrar data e responsável.
- A chave privada de descriptografia fica com **duas pessoas** de confiança (guardada em gerenciador de senhas, não em repositório).

## Domínio e DNS

- Registrar em `registro.br`. Preferir `.org.br` (entidade sem fins lucrativos, exige CNPJ); plano B `.com.br`. Nome com até 26 caracteres antes da extensão.
- **Titular:** CNPJ da paróquia (ou da ABIMC), **nunca** o CPF de um voluntário. A troca de titularidade exige carta com firma reconhecida, enviada pelo correio.
- E-mail de contato do registro: caixa institucional que mais de uma pessoa acompanha.
- Apontar o DNS para a hospedagem (registros indicados pelo provedor), forçar HTTPS e redirecionar `www` para o domínio principal (ou o contrário, uma escolha só).
- Se houver mais de um domínio, escolher o principal e redirecionar os demais com status permanente.

## Google OAuth

- Criar projeto no Google Cloud com tela de consentimento **em produção** (escopos básicos de identidade apenas: `openid`, e-mail e perfil). Conferir na documentação do Google as regras vigentes de limite de usuários em modo de teste.
- Cadastrar as URIs de redirecionamento de cada ambiente.
- A conta proprietária do projeto Google deve ser **institucional** (não pessoal), com ao menos dois administradores.

## Monitoramento

| O que | Como | Quem recebe |
|---|---|---|
| Disponibilidade do site | Verificador externo gratuito acessando `/api/health` a cada 5 min | Pascom + admin |
| Erros | Sentry (confirmar limite do plano gratuito) ou equivalente | Admin técnico |
| Banco | Alertas do Atlas | Admin técnico + secretaria |
| Imagens | Uso do Cloudinary visível no painel; alerta ao chegar em 70% | Pascom |
| Hospedagem | Aviso de uso da Vercel | Admin técnico |

## Rollback

- **Aplicação:** promover o deploy anterior no painel da hospedagem (instantâneo). Não depende de migração de banco.
- **Dados:** não há migração automática de esquema. Alterações de modelo que exigem conversão de dados devem vir com script em `scripts/` e teste, e ser aplicadas manualmente com backup recente.

## Runbook (resumo operacional)

| Situação | Ação |
|---|---|
| Site fora do ar | Ver status da hospedagem e do Atlas; promover deploy anterior; checar `/api/health` |
| Horário errado publicado | Corrigir em `Painel → Horários`; a página atualiza em segundos. Se urgente, criar **aviso** (banner) |
| Notícia indevida | `Despublicar` (imediato); depois corrigir. O log registra quem fez |
| Pessoa saiu da equipe | Admin desativa o usuário; revisar contas compartilhadas |
| Perda de acesso do admin | Segundo admin recadastra; em último caso, `ADMIN_EMAILS` + procedimento documentado |
| Suspeita de conta comprometida | Desativar o usuário, revisar o `AuditLog`, despublicar o que for suspeito, rotacionar segredos se necessário |
| Atlas chegando no limite | Arquivar conteúdo antigo ou migrar para plano pago; avisar o admin técnico |
| Cloudinary chegando no limite | Reduzir presets/imagens grandes; avaliar plano |
| Transmissão não aparece | Conferir o horário previsto de transmissão em `Painel → Horários` e o ID do canal em `Painel → Configurações`; usar botão "Assistir no YouTube" |

## Contas e responsáveis (preencher no go-live)

| Serviço | Titular institucional | Administradores (≥ 2) |
|---|---|---|
| Registro.br | `TODO(conteudo)` | |
| Hospedagem (Vercel) | `TODO(conteudo)` | |
| MongoDB Atlas | `TODO(conteudo)` | |
| Cloudinary | `TODO(conteudo)` | |
| Google Cloud (OAuth) | `TODO(conteudo)` | |
| GitHub | `TODO(conteudo)` | |
| Sentry / monitoramento | `TODO(conteudo)` | |

## Checklist de go-live

- [ ] Domínio registrado com titular institucional e DNS apontado; HTTPS ativo.
- [ ] Variáveis de produção configuradas; `E2E_FAKE_AUTH` ausente.
- [ ] Google OAuth em modo de produção com URIs de produção.
- [ ] Primeiro admin entrou; segundo admin cadastrado.
- [ ] Banco de produção separado do de desenvolvimento; usuário de aplicação com menor privilégio.
- [ ] Backup agendado e restauração testada.
- [ ] Alertas do Atlas e do Cloudinary ativos; verificador de disponibilidade ativo.
- [ ] `TODO(conteudo)` zerado nas rotas públicas.
- [ ] Política de privacidade e de uso de imagem revisadas e publicadas.
- [ ] `robots.txt` e `sitemap.xml` corretos; `/painel` com `noindex`.
- [ ] Lighthouse e axe dentro dos limites.
- [ ] Consulta à hospedagem sobre uso não comercial respondida e registrada (ADR-0006).
- [ ] Guias de uso entregues às equipes.
- [ ] Instagram: link da bio apontando para `/links`.
