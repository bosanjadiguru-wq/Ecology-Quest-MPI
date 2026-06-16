/* =========================================================================
   ECO-QUEST: Saving Sendawar — Content Data
   Materi Environmental Issues (English, Kelas 11) — selaras RPM SMAN 4 Sendawar
   ========================================================================= */
window.ECO_CONTENT = {
  meta: {
    title: "ECO-QUEST",
    subtitle: "Saving Sendawar",
    course: "English · Environmental Issues · Grade 11",
    school: "SMA Negeri 4 Sendawar",
    totalStages: 6,
    totalStars: 5
  },

  // Stage order + activity type (fixed). Positions come from the active map below.
  stages: [
    { id: 1, type: "presentation" },
    { id: 2, type: "dragwords" },
    { id: 3, type: "truefalse" },
    { id: 4, type: "memory" },
    { id: 5, type: "questionset" },
    { id: 6, type: "finish" }
  ],

  // Background maps (asli Lumi template). Node coords as % (left, top) per map,
  // sudah ditempel di atas pulau/jalur. Urutan array = stage 1..6.
  maps: {
    map11: {
      name: "Peta 11 · Kota & Kubah",
      bg: "assets/img/map11.gif",
      nodes: [
        { x: 11, y: 53 },
        { x: 9,  y: 20 },
        { x: 30, y: 35 },
        { x: 54, y: 44 },
        { x: 70, y: 24 },
        { x: 65, y: 50 }
      ]
    },
    map10: {
      name: "Peta 10 · Studio Kreatif",
      bg: "assets/img/map10.gif",
      nodes: [
        { x: 12, y: 62 },
        { x: 16, y: 34 },
        { x: 26, y: 45 },
        { x: 41, y: 52 },
        { x: 55, y: 58 },
        { x: 81, y: 68 }
      ]
    }
  },
  mapOrder: ["map11", "map10"],

  scenes: {
    // ---------------------------------------------------------------- SCENE 1
    1: {
      name: "Mission Briefing",
      label: "Mission Briefing",
      icon: "compass",
      level: "C1–C2",
      tagline: "Understand the problem & the key language",
      slides: [
        {
          heading: "Welcome, Eco-Agent!",
          body: "Our region, East Kalimantan, is one of the richest natural areas on Earth — but it is also facing serious environmental issues. An <b>environmental issue</b> is a problem that harms the natural world or human life, and most of these problems are caused by human activity. In this quest, you will explore real problems around Sendawar, learn the English you need to talk about them, and design solutions that truly help. Are you ready? Your mission starts now.",
          vocab: ["environmental issue", "natural resources", "human activity", "region", "sustainable"]
        },
        {
          heading: "Know the Problems",
          body: "<ul>" +
            "<li><b>Deforestation</b> — the large-scale clearing of forests for farming, settlement, or industry. It destroys habitats and reduces biodiversity.</li>" +
            "<li><b>Pollution</b> — the contamination of the environment by harmful substances: air, water, soil, and plastic pollution.</li>" +
            "<li><b>Climate Change</b> — the rise in the Earth's average temperature, mainly caused by greenhouse gases from human activity.</li>" +
            "<li><b>Biodiversity Loss</b> — the disappearance of plant and animal species when their habitats are destroyed.</li>" +
            "<li><b>Resource Depletion</b> — using water, minerals, and fuel faster than the Earth can replace them.</li>" +
            "</ul>",
          vocab: ["ecosystem", "habitat", "emission", "greenhouse effect", "conservation", "renewable energy"]
        },
        {
          heading: "A Real Problem Close to Home",
          body: "In several villages near Sendawar, clean water is becoming hard to find. <b>Because of</b> long dry seasons, the traditional wells dry up faster than before. <b>As a result of</b> illegal mining upstream, the river water — once a safe alternative — is now contaminated. <b>Consequently</b>, families must walk far or buy water at high prices, and children often get sick.<br><br>At the same time, East Kalimantan faces the <b>palm oil dilemma</b>. Plantations bring jobs and income, but clearing forests for them <b>leads to</b> deforestation, habitat loss, and conflict with local communities. These problems are connected — and they need balanced, sustainable solutions, not easy answers.",
          vocab: ["dry season", "illegal mining", "contaminated", "palm oil", "dilemma"]
        },
        {
          heading: "Tools to Talk About the Environment",
          body: "<b>Cause connectors:</b> because of, due to, as a result of<br><span class='ex'>“Because of deforestation, many species lost their homes.”</span><br><br>" +
            "<b>Effect connectors:</b> consequently, therefore, lead to, result in, cause<br><span class='ex'>“Pollution leads to disease.”</span><br><br>" +
            "<b>Type 0:</b> If + present, present — <span class='ex'>“If plastic enters the ocean, it harms marine life.”</span><br>" +
            "<b>Type 1:</b> If + present, will + verb — <span class='ex'>“If we plant more trees, the air will improve.”</span><br>" +
            "<b>Type 2:</b> If + past, would + verb — <span class='ex'>“If I were a leader, I would ban single-use plastics.”</span>",
          vocab: ["cause", "effect", "connector", "conditional", "if-clause"]
        },
        {
          heading: "Your Quest Across the Map",
          body: "Across this map, you will face five challenges: <b>Cause &amp; Effect Lab → Myth Buster → Vocabulary Vault → Solution Strategist → Mission Complete</b>. If you complete every stage, you will earn the title of <b>true Eco-Agent</b> — and you will be ready to design a real digital poster and join the class debate. The future of Sendawar is in your hands!",
          vocab: ["challenge", "mission", "solution", "poster", "debate"]
        }
      ]
    },

    // ---------------------------------------------------------------- SCENE 2
    2: {
      name: "Cause & Effect Lab",
      label: "Cause & Effect Lab",
      icon: "flask",
      level: "C4",
      tagline: "Drag the word that completes each cause–effect statement.",
      instruction: "Drag each word from the bank into the correct blank to complete the cause–effect statements.",
      bank: ["Deforestation", "consequently", "result", "drought", "lead", "mitigate", "renewable", "causes", "flood", "recycle", "profit"],
      sentences: [
        { before: "", answer: "Deforestation", after: " reduces biodiversity and destroys habitats." },
        { before: "Factories burn fossil fuels; ", answer: "consequently", after: ", greenhouse gases rise." },
        { before: "As a ", answer: "result", after: " of upstream mining, the river becomes contaminated." },
        { before: "Because of a long ", answer: "drought", after: ", traditional wells dry up faster." },
        { before: "Plastic waste in rivers can ", answer: "lead", after: " to the death of marine animals." },
        { before: "Planting more trees helps ", answer: "mitigate", after: " climate change." },
        { before: "Switching to ", answer: "renewable", after: " energy lowers carbon emissions." },
        { before: "Poor waste management ", answer: "causes", after: " soil and water pollution." }
      ]
    },

    // ---------------------------------------------------------------- SCENE 3
    3: {
      name: "Myth Buster",
      label: "Myth Buster",
      icon: "shield",
      level: "C5",
      tagline: "Evaluate each claim. Is it True or False?",
      questions: [
        {
          text: "Palm oil brings economic profit, therefore the environmental damage it causes is always acceptable.",
          answer: false,
          solution: "FALSE. Economic benefit does not automatically justify damage — we need sustainable practices that balance profit and conservation."
        },
        {
          text: "Climate change only affects polar regions and has no impact on Sendawar.",
          answer: false,
          solution: "FALSE. Climate change is global; its effects are felt locally too — droughts, extreme weather, and water stress around Sendawar."
        },
        {
          text: "Recycling and reforestation are examples of conservation efforts.",
          answer: true,
          solution: "TRUE. Both are legitimate actions that protect and preserve nature."
        }
      ]
    },

    // ---------------------------------------------------------------- SCENE 4
    4: {
      name: "Vocabulary Vault",
      label: "Vocabulary Vault",
      icon: "vault",
      level: "C1–C2",
      tagline: "Match each term with its meaning.",
      instruction: "Flip the cards and match each environmental term to its correct meaning.",
      pairs: [
        { term: "Deforestation",   meaning: "Large-scale clearing of forests", emoji: "🪓" },
        { term: "Renewable Energy", meaning: "Energy from sources that replenish (solar, wind)", emoji: "🌬️" },
        { term: "Biodiversity",    meaning: "The variety of plant & animal species", emoji: "🦧" },
        { term: "Conservation",    meaning: "Protecting & preserving nature", emoji: "🛡️" },
        { term: "Mitigate",        meaning: "To reduce the severity of a problem", emoji: "⬇️" },
        { term: "Ecosystem",       meaning: "Living things interacting with environment", emoji: "🌍" }
      ]
    },

    // ---------------------------------------------------------------- SCENE 5
    5: {
      name: "Solution Strategist",
      label: "Solution Strategist",
      icon: "bulb",
      level: "C4–C5",
      tagline: "Choose the best answer for each strategic question.",
      questions: [
        {
          text: "If we reduce plastic waste, the ocean ecosystem ___ recover.",
          options: ["is", "will", "would", "recovered"],
          answer: 1,
          solution: "“will” — Type 1 conditional (If + present, will + verb) describes a likely future result."
        },
        {
          text: "What is the best sustainable fix for the Sendawar water crisis?",
          options: [
            "Buy bottled water every week",
            "Restore upstream forests & regulate mining to protect the water catchment",
            "Dig deeper wells",
            "Relocate the villagers"
          ],
          answer: 1,
          solution: "Restoring forests and regulating mining tackles the ROOT cause — it protects the whole water catchment, not just the symptom."
        },
        {
          text: "If communities ___ more power over land use, they ___ protect forests better.",
          options: ["had / would", "have / will", "will have / would", "had / will"],
          answer: 0,
          solution: "“had / would” — Type 2 conditional (If + past, would + verb) for an imagined / hypothetical situation."
        },
        {
          text: "Which one is an EFFECT of climate change?",
          options: ["Burning fossil fuels", "Rising sea levels", "Industrial emissions", "Deforestation"],
          answer: 1,
          solution: "Rising sea levels is a RESULT (effect). The others are causes that drive climate change."
        },
        {
          text: "“Growth always justifies environmental damage.” What is the best critical response?",
          options: [
            "Agree — money matters most",
            "Disagree — balance growth & conservation through sustainable practices",
            "Ignore it",
            "Stop all development"
          ],
          answer: 1,
          solution: "A balanced, critical response rejects the false trade-off and argues for sustainable development."
        }
      ]
    },

    // ---------------------------------------------------------------- SCENE 6
    6: {
      name: "Mission Complete",
      label: "Mission Complete",
      icon: "flag",
      level: "C5–C6",
      tagline: "Reflect and design your real-world action.",
      closing: "Mission accomplished, Eco-Agent! You analyzed the problem, evaluated the claims, and designed real solutions for Sendawar.",
      reflectionPrompt: "What is ONE environmental action you will take after this quest? Write it as a Type 1 conditional.",
      reflectionHint: "Example: “If I bring my own bottle every day, I will reduce plastic waste at school.”"
    }
  }
};
