import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

function loadLocalEnv(): void {
  for (const file of [".env.local", ".env"]) {
    const full = path.join(process.cwd(), file);
    if (fs.existsSync(full) && typeof process.loadEnvFile === "function") {
      process.loadEnvFile(full);
    }
  }
}

async function main(): Promise<void> {
  loadLocalEnv();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI não configurada em .env.local ou .env.");
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Conexão com MongoDB não inicializada.");
  }

  const now = new Date();

  // 1. Configurações do site (apenas dados confirmados)
  await db.collection("sitesettings").updateOne(
    { singletonKey: "default" },
    {
      $set: {
        singletonKey: "default",
        officialName: "Paróquia Nossa Senhora da Imaculada Conceição",
        aliases: [
          "Paróquia Imaculada Conceição",
          "Igreja Nossa Senhora Imaculada Conceição",
        ],
        address:
          'Praça Nossa Senhora da Imaculada Conceição, na entrada da cidade pela Ponte Roldão de Oliveira ("Ponte Velha")',
        whatsappUrl: "https://wa.me/556799996607",
        socials: {
          instagram: "https://www.instagram.com/imaculadaconceicao_aq/",
          facebook: "https://www.facebook.com/imaculadaconceicaoms",
          youtube: "https://www.youtube.com/@imaculadaconceicaoms",
        },
        youtubeChannelId: "UC0drZ2N8GyS0KtcTpdG4Rjg",
        livestream: {
          minutesBefore: 15,
          minutesAfter: 90,
        },
        imagePolicyVersion: "1.0",
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  // 2. Comunidades (sem Dois Irmãos do Buriti nem Anastácio; sem duplicar Matriz)
  const communities = [
    {
      slug: "igreja-matriz",
      name: "Igreja Matriz",
      address:
        'Praça Nossa Senhora da Imaculada Conceição, na entrada da cidade pela Ponte Roldão de Oliveira ("Ponte Velha") — Aquidauana-MS',
    },
    {
      slug: "sagrada-familia",
      name: "Comunidade Sagrada Família",
      address: "",
    },
    {
      slug: "santo-antonio",
      name: "Comunidade Santo Antônio",
      address: "",
    },
    {
      slug: "sao-pedro",
      name: "Comunidade São Pedro",
      address: "",
    },
    {
      slug: "nossa-senhora-do-perpetuo-socorro",
      name: "Comunidade Nossa Senhora do Perpétuo Socorro",
      address: "Rua Estevão Alves Corrêa, 1839, Bairro Alto — Aquidauana-MS",
    },
    {
      slug: "nossa-senhora-das-dores",
      name: "Comunidade Nossa Senhora das Dores",
      address: "",
    },
    {
      slug: "nossa-senhora-aparecida",
      name: "Comunidade Nossa Senhora Aparecida",
      address: "",
    },
  ] as const;

  for (const item of communities) {
    await db.collection("communities").updateOne(
      { slug: item.slug },
      {
        $set: {
          name: item.name,
          slug: item.slug,
          address: item.address,
          active: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
  }

  const matriz = await db
    .collection("communities")
    .findOne({ slug: "igreja-matriz" });

  // 3. Horários regulares na Matriz (idempotente por tipo + dia da semana + comunidade)
  let schedulesInserted = 0;
  if (matriz) {
    const regularSchedules = [
      {
        type: "mass",
        weekday: 0,
        slots: [
          {
            _id: new mongoose.Types.ObjectId(),
            start: "08:30",
            broadcastPlanned: false,
          },
          {
            _id: new mongoose.Types.ObjectId(),
            start: "19:30",
            broadcastPlanned: true,
          },
        ],
        tags: [] as string[],
      },
      {
        type: "mass",
        weekday: 4,
        slots: [
          {
            _id: new mongoose.Types.ObjectId(),
            start: "19:30",
            label: "Missa do Santíssimo",
            broadcastPlanned: true,
          },
        ],
        tags: ["adoration_after_communion"],
      },
      {
        type: "confession",
        weekday: 4,
        slots: [
          {
            _id: new mongoose.Types.ObjectId(),
            start: "08:00",
            end: "11:00",
            broadcastPlanned: false,
          },
          {
            _id: new mongoose.Types.ObjectId(),
            start: "14:00",
            end: "17:00",
            broadcastPlanned: false,
          },
        ],
        tags: [] as string[],
      },
      ...[1, 2, 3, 4, 5].map((weekday) => ({
        type: "office",
        weekday,
        slots: [
          {
            _id: new mongoose.Types.ObjectId(),
            start: "08:00",
            end: "11:00",
            broadcastPlanned: false,
          },
          {
            _id: new mongoose.Types.ObjectId(),
            start: "13:00",
            end: "17:30",
            broadcastPlanned: false,
          },
        ],
        tags: [] as string[],
      })),
    ];

    for (const entry of regularSchedules) {
      const existing = await db.collection("scheduleentries").findOne({
        type: entry.type,
        weekday: entry.weekday,
        communityId: matriz._id,
      });
      if (!existing) {
        await db.collection("scheduleentries").insertOne({
          type: entry.type,
          weekday: entry.weekday,
          communityId: matriz._id,
          slots: entry.slots,
          tags: entry.tags,
          active: true,
          createdAt: now,
          updatedAt: now,
        });
        schedulesInserted += 1;
      }
    }
  }

  // 4. Clero
  const clergyMembers = [
    {
      name: "Pe. Celso Cruz, CSSR",
      congregation: "C.Ss.R.",
      bio: "Missionário Redentorista.",
      role: "parish_priest",
    },
    {
      name: "Pe. Francisco Cáceres, CSSR",
      congregation: "C.Ss.R.",
      bio: "Missionário Redentorista.",
      role: "parochial_vicar",
    },
  ] as const;

  for (const m of clergyMembers) {
    let doc = await db.collection("clergies").findOne({ name: m.name });
    if (!doc) {
      const res = await db.collection("clergies").insertOne({
        name: m.name,
        congregation: m.congregation,
        bio: m.bio,
        createdAt: now,
        updatedAt: now,
      });
      doc = { _id: res.insertedId };
    }

    const existingAssign = await db.collection("clergyassignments").findOne({
      clergyId: doc._id,
      role: m.role,
    });
    if (!existingAssign) {
      await db.collection("clergyassignments").insertOne({
        clergyId: doc._id,
        role: m.role,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  // 5. Pastorais, movimentos e serviços (sem ABIMC e sem contato pessoal sem consentimento)
  const pastorals = [
    {
      slug: "pascom",
      name: "Pastoral da Comunicação (Pascom)",
      kind: "pastoral",
      description:
        "Responsável pela comunicação paroquial, transmissões ao vivo, registros fotográficos e manutenção do site oficial.",
    },
    {
      slug: "catequese",
      name: "Catequese",
      kind: "pastoral",
      description:
        "Iniciação à vida cristã de crianças, jovens e adultos na paróquia.",
    },
    {
      slug: "servidores-do-altar",
      name: "Servidores do Altar",
      kind: "service",
      description:
        "Serviço ao altar nas celebrações litúrgicas da Igreja Matriz e comunidades.",
    },
    {
      slug: "ecc",
      name: "Encontro de Casais com Cristo (ECC)",
      kind: "movement",
      description:
        "Serviço da Igreja voltado à evangelização e fortalecimento das famílias.",
    },
    {
      slug: "pastoral-da-crianca",
      name: "Pastoral da Criança",
      kind: "pastoral",
      description:
        "Acompanhamento de gestantes e crianças junto às famílias da comunidade.",
    },
    {
      slug: "pastoral-vocacional-sav",
      name: "Pastoral Vocacional / SAV",
      kind: "pastoral",
      description:
        "Serviço de Animação Vocacional voltado ao discernimento e cultivo das vocações.",
    },
    {
      slug: "segue-me",
      name: "Segue-me",
      kind: "movement",
      description: "Encontro de jovens com Cristo na vida paroquial.",
    },
    {
      slug: "fraternidades-sao-clemente-e-santa-rosa",
      name: "Fraternidades São Clemente e Santa Rosa",
      kind: "movement",
      description:
        "Grupos de espiritualidade e convivência ligados à paróquia.",
    },
    {
      slug: "essa",
      name: "Escola de Evangelização Santo André (ESSA)",
      kind: "movement",
      description:
        "Cursos e encontros de formação e evangelização para a comunidade.",
    },
    {
      slug: "inflama-jovem",
      name: "Inflama Jovem",
      kind: "movement",
      description:
        "Iniciativa de espiritualidade e evangelização voltada à juventude.",
    },
  ] as const;

  for (const item of pastorals) {
    await db.collection("pastorals").updateOne(
      { slug: item.slug },
      {
        $set: {
          name: item.name,
          slug: item.slug,
          kind: item.kind,
          description: item.description,
          contactConsent: false,
          active: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
  }

  // 6. Eventos: 8 séries anuais + 3 edições de 2026 realizadas
  const seriesList = [
    {
      slug: "novena-e-festa-da-padroeira",
      name: "Novena e Festa da Padroeira",
      category: "parish",
      typicalMonth: "29/11 a 08/12",
      description:
        "Celebração anual em honra a Nossa Senhora da Imaculada Conceição.",
    },
    {
      slug: "cerco-de-jerico",
      name: "Cerco de Jericó",
      category: "parish",
      typicalMonth: "",
      description: "Semana de oração e adoração na paróquia.",
    },
    {
      slug: "trilha-da-fe",
      name: "Trilha da Fé",
      category: "parish",
      typicalMonth: "",
      description: "Caminhada e vivência comunitária de fé.",
    },
    {
      slug: "segue-me",
      name: "Segue-me",
      category: "parish",
      typicalMonth: "",
      description: "Encontro anual de jovens com Cristo.",
    },
    {
      slug: "crisma",
      name: "Crisma",
      category: "parish",
      typicalMonth: "",
      description: "Celebração anual do Sacramento da Confirmação.",
    },
    {
      slug: "inflama-jovem",
      name: "Inflama Jovem",
      category: "pastoral",
      typicalMonth: "",
      description: "Encontro jovem de oração e evangelização.",
    },
    {
      slug: "corpus-christi",
      name: "Corpus Christi",
      category: "parish",
      typicalMonth: "maio ou junho",
      description: "Solenidade do Santíssimo Corpo e Sangue de Cristo.",
    },
    {
      slug: "semana-nacional-da-familia",
      name: "Semana Nacional da Família",
      category: "parish",
      typicalMonth: "agosto",
      description: "Semana dedicada à oração e reflexão sobre a família.",
    },
  ] as const;

  for (const s of seriesList) {
    await db.collection("eventseries").updateOne(
      { slug: s.slug },
      {
        $set: {
          name: s.name,
          slug: s.slug,
          category: s.category,
          recurring: true,
          ...(s.typicalMonth ? { typicalMonth: s.typicalMonth } : {}),
          description: s.description,
          active: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
  }

  const editions2026 = [
    {
      seriesSlug: "novena-e-festa-da-padroeira",
      year: 2026,
      startDate: "2026-11-29",
      endDate: "2026-12-08",
      status: "confirmed",
      location: "Igreja Matriz",
      scheduleSummary:
        "Terço Mariano às 18h45 e Missa com Novena às 19h30. Tema 2026: Maria Imaculada, Mãe do Redentor: Anúncio de Vida e Salvação para o Mundo.",
    },
    {
      seriesSlug: "cerco-de-jerico",
      year: 2026,
      startDate: "2026-11-23",
      endDate: "2026-11-29",
      status: "confirmed",
      location: "Igreja Matriz",
      scheduleSummary:
        "Realizado de 23 a 29 de novembro, das 05h às 06h30, na Igreja Matriz (data alterada em relação à prevista).",
    },
    {
      seriesSlug: "inflama-jovem",
      year: 2026,
      startDate: "2026-11-20",
      endDate: "2026-11-20",
      status: "confirmed",
      scheduleSummary: "Edição 2026 realizada na sexta-feira, 20 de novembro.",
    },
  ] as const;

  for (const ed of editions2026) {
    const series = await db
      .collection("eventseries")
      .findOne({ slug: ed.seriesSlug });
    if (!series) continue;

    await db.collection("eventoccurrences").updateOne(
      { seriesId: series._id, year: ed.year },
      {
        $set: {
          seriesId: series._id,
          year: ed.year,
          startDate: ed.startDate,
          endDate: ed.endDate,
          status: ed.status,
          ...("location" in ed ? { location: ed.location } : {}),
          scheduleSummary: ed.scheduleSummary,
          overrideSchedule: false,
          program: [],
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
  }

  // 7. Notícias iniciais (só fatos confirmados)
  const existingAdmin = await db.collection("users").findOne({ role: "admin" });
  const authorId = existingAdmin?._id ?? new mongoose.Types.ObjectId();

  const posts = [
    {
      slug: "novo-site-da-paroquia-no-ar",
      title: "Novo site da paróquia no ar",
      summary:
        "Conheça o novo portal oficial da Paróquia Nossa Senhora da Imaculada Conceição com horários, transmissões ao vivo, agenda e fotos.",
      category: "news",
      pinned: true,
      bodyHtml:
        '<p>A Paróquia Nossa Senhora da Imaculada Conceição, em Aquidauana-MS (Diocese de Jardim), está com seu novo site oficial no ar.</p><p>Aqui você encontra rapidamente os <strong>horários de missas, confissões e atendimento da secretaria</strong>, acompanha as <strong>transmissões ao vivo pelo YouTube</strong>, confere a <strong>agenda paroquial</strong>, acessa os <strong>álbuns de fotos</strong> organizados pela Pascom e conhece nossas comunidades, pastorais e a ABIMC.</p><p>Continue também acompanhando as novidades do dia a dia pelo nosso <a href="https://www.instagram.com/imaculadaconceicao_aq/" rel="noopener noreferrer">Instagram oficial</a>, pela <a href="https://www.facebook.com/imaculadaconceicaoms" rel="noopener noreferrer">página no Facebook</a> e pelo <a href="https://www.youtube.com/@imaculadaconceicaoms" rel="noopener noreferrer">canal no YouTube</a>.</p>',
    },
    {
      slug: "horarios-da-secretaria-paroquial",
      title: "Horários da Secretaria Paroquial",
      summary:
        "Confira os dias e horários regulares de atendimento presencial e pelo WhatsApp da Secretaria Paroquial.",
      category: "notice",
      pinned: false,
      bodyHtml:
        '<p>A Secretaria Paroquial da Igreja Matriz atende a comunidade nos seguintes horários regulares:</p><ul><li><strong>Segunda a sexta-feira:</strong> das 8h às 11h e das 13h às 17h30.</li><li><strong>Sábados e domingos:</strong> sem atendimento na secretaria.</li></ul><p>Em caso de dúvidas sobre sacramentos, intenções de missa ou documentos, entre em contato pelo <a href="https://wa.me/556799996607" rel="noopener noreferrer">WhatsApp da secretaria</a> ou consulte a página de <a href="/contato">Contato</a>.</p>',
    },
    {
      slug: "missas-e-confissoes-horarios-regulares",
      title: "Missas e confissões: horários regulares",
      summary:
        "Veja os horários regulares de missas, Missa do Santíssimo com adoração e atendimento de confissões na Igreja Matriz.",
      category: "liturgy",
      pinned: false,
      bodyHtml:
        '<p>Confira os horários regulares de celebrações e atendimento na Igreja Matriz:</p><ul><li><strong>Domingo — Missas:</strong> às 8h30 e às 19h30 (transmissão ao vivo prevista na missa das 19h30).</li><li><strong>Quinta-feira — Missa do Santíssimo:</strong> às 19h30, com adoração após a comunhão e transmissão ao vivo prevista.</li><li><strong>Quinta-feira — Confissões:</strong> das 8h às 11h e das 14h às 17h.</li></ul><p>Para conferir alterações em datas festivas, novenas ou feriados, consulte sempre a página de <a href="/horarios">Horários</a>.</p>',
    },
  ] as const;

  for (const post of posts) {
    await db.collection("posts").updateOne(
      { slug: post.slug },
      {
        $setOnInsert: {
          title: post.title,
          slug: post.slug,
          summary: post.summary,
          bodyHtml: post.bodyHtml,
          category: post.category,
          authorId,
          status: "published",
          publishedAt: now,
          pinned: post.pinned,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  // 8. Botões padrão do Linktree (R1-13)
  const defaultLinks = [
    {
      label: "Horários de missas e confissões",
      url: "/horarios",
      icon: "clock",
      order: 0,
    },
    {
      label: "Transmissão ao vivo",
      url: "/transmissao",
      icon: "youtube",
      order: 1,
    },
    {
      label: "Agenda paroquial",
      url: "/agenda",
      icon: "calendar",
      order: 2,
    },
    {
      label: "Álbuns de fotos",
      url: "/fotos",
      icon: "camera",
      order: 3,
    },
    {
      label: "Sacramentos",
      url: "/sacramentos",
      icon: "cross",
      order: 4,
    },
    {
      label: "Instagram oficial",
      url: "https://www.instagram.com/imaculadaconceicao_aq/",
      icon: "instagram",
      order: 5,
    },
    {
      label: "WhatsApp da Secretaria",
      url: "https://wa.me/556799996607",
      icon: "whatsapp",
      order: 6,
    },
  ] as const;

  for (const link of defaultLinks) {
    await db.collection("linkitems").updateOne(
      { url: link.url },
      {
        $setOnInsert: {
          label: link.label,
          url: link.url,
          icon: link.icon,
          imageLayout: "icon",
          order: link.order,
          active: true,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  const totalSchedules = await db
    .collection("scheduleentries")
    .countDocuments();
  console.log(
    [
      "Seed da paróquia concluído (idempotente, sem dados de teste):",
      `- Comunidades: ${communities.length}`,
      `- Horários regulares inseridos agora: ${schedulesInserted} (total: ${totalSchedules})`,
      `- Clero: ${clergyMembers.length} membros`,
      `- Pastorais/movimentos/serviços: ${pastorals.length}`,
      `- Eventos: ${seriesList.length} séries + ${editions2026.length} edições de 2026`,
      `- Notícias iniciais: ${posts.length}`,
      `- Botões do linktree: ${defaultLinks.length}`,
    ].join("\n"),
  );

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error("Erro ao executar seed da paróquia:", error);
  process.exit(1);
});
