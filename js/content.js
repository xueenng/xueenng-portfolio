/* ============================================================
   content.js - exported from the admin portal 2026-07-21T08:43:34.807Z
   Replace js/content.js with this file (or Publish from the site editor).
   ============================================================ */
window.PORTFOLIO_CONTENT = {
  "schema": 2,
  "meta": {
    "accent": "#E8A200",
    "defaultTheme": "light",
    "siteTitle": "Ng Xue En — XE Studio · Systems by day, worlds by night",
    "adminHash": "102e086a107cbe"
  },
  "identity": {
    "name": "Ng Xue En",
    "monogram": "XE",
    "title": "Business System Analyst & Creative Technologist",
    "tagline": "I build systems that run without me - and worlds you can step into.",
    "summary": "Business System Analyst at Golden Pet Industries with a Computer Science background (UTAR). By day I design end-to-end automation: AI document pipelines, ERP data syncs, monitoring and notification systems - self-hosted, self-running. Off the clock I build playable worlds, including a VR escape room set in a real Malaysian heritage castle. Two sides, one habit: take something manual and messy, and make it run beautifully on its own.",
    "location": "Ipoh, Perak, Malaysia",
    "email": "xueenng5678@gmail.com",
    "avatar": "",
    "photo": "assets/me.jpg",
    "photoCaption": "hello, it's me",
    "links": [
      {
        "label": "GitHub",
        "url": "https://github.com/xueenng"
      },
      {
        "label": "LinkedIn",
        "url": "https://my.linkedin.com/in/ng-xue-en-5516962b1"
      }
    ]
  },
  "aboutLetter": {
    "statement": "Business System Analyst at Golden Pet Industries.",
    "day": "I build AI document pipelines, ERP integrations and reporting systems.",
    "night": "Outside work, I build a VR escape room at Kellie’s Castle.",
    "signoff": "Systems and stories, made with care.",
    "notes": [
      { "title": "Building", "text": "Read my professional background →" },
      { "title": "Creating", "text": "Read about my VR work →" },
      { "title": "Learning", "text": "See what I’m learning →" }
    ]
  },
  "hero": {
    "kicker": "XE Studio - portfolio of Ng Xue En",
    "headline": "Systems by day.\nWorlds by night.",
    "subline": "I build systems that think, automate, and engage. Every project below is alive—run the pipelines, step through the escape room, and watch the systems think.",
    "terminal": [
      "$ whoami",
      "xue-en : business system analyst / creative technologist",
      "$ ./run_pipeline --all",
      "[OK] documents read, verified, renamed and filed",
      "[OK] exchange rates synced into the ERP",
      "[OK] alerts routed to the right people",
      "$ ./load_world kellies-castle",
      "[OK] world loaded. good luck getting out.",
      "$ status",
      "all systems green. built by hand, runs on its own."
    ],
    "stats": [
      {
        "value": "19",
        "label": "projects you can run right here"
      },
      {
        "value": "24/7",
        "label": "self-hosted automation platform"
      },
      {
        "value": "800",
        "label": "AI-assisted hours (estimated)",
        "live": { "kind": "hours", "startDate": "2026-04-26", "asOf": "2026-07-21", "asOfValue": 800 }
      },
      {
        "value": "—",
        "label": "visitors and counting",
        "live": { "kind": "visitors", "goatcounter": "https://xueenng.goatcounter.com/counter/TOTAL.json" }
      }
    ]
  },
  "now": [
    "Rolling out the operations portal at work",
    "Polishing the web build of the VR escape room",
    "Learning: scroll-driven animations and 3D on the web"
  ],
  "sections": {
    "selected": {
      "heading": "Selected work",
      "sub": "Two projects, running for you."
    },
    "projects": {
      "heading": "All Projects",
      "sub": "Every place in the valley is a story I built."
    },
    "skills": {
      "heading": "Toolbox",
      "sub": "What I build with, grouped by how I actually use it."
    },
    "journey": {
      "heading": "Journey",
      "sub": "From 10 straight As at SPM to production automation systems.\nWhere I have been and what I shipped along the way."
    },
    "achievements": {
      "heading": "Hall of Achievements",
      "sub": "Milestones, memories and moments worth keeping."
    },
    "contact": {
      "heading": "Connect",
      "sub": "Have an automation challenge or an interactive idea? I’d love to hear it."
    }
  },
  "projects": [
    {
      "id": "vr-escape-room",
      "caseStudy": {
        "sections": [
          {
            "label": "User need",
            "text": "My final-year project explored how a historical site could become an experience people actively investigate and learn from, rather than only observe."
          },
          {
            "label": "Requirements",
            "text": "I translated the learning objectives into a historically grounded setting, puzzles that use heritage information, understandable interaction feedback, and a flow from the main menu through level selection, puzzle completion and the next chapter. The design also included a separate 360-degree exploration mode and adjustable turning and audio options."
          },
          {
            "label": "My decisions",
            "text": "I used locked level buttons to show the guided chapter sequence, with a separate VR-360 entry for free exploration. I connected diary collection, quizzes and message sequencing to the castle story. For the quiz, I showed an explicit completion message and reward so players could see what had changed. These choices followed my comparison of existing escape-room approaches for visual clues, narrative, educational value and interaction."
          },
          {
            "label": "Validation",
            "text": "My FYP presentation records expected and actual results for 25 system tests, all marked PASS. Relevant checks include level-progress locks (TC07), diary-to-quiz flow (TC10), UI feedback (TC12) and VR-360 navigation (TC20). The original screenshots show the related interfaces; the recorded tests report their behavior. In a Google Forms questionnaire with 10 participants, 90% gave the highest rating for increased interest and understanding of Kellie's Castle and heritage tourism. This is a self-reported questionnaire result."
          },
          {
            "label": "Outcome",
            "text": "I modelled the castle in Blender and built three escape-room chapters plus a VR-360 exploration mode in Unity. The project connects learning objectives to interaction choices and recorded system checks. Original screenshots and gameplay footage show the delivered experience."
          }
        ],
        "links": [
          {
            "label": "Chapter sequence: original level menu",
            "url": "assets/fyp/08-level-select.jpg"
          },
          {
            "label": "Quiz completion: original feedback",
            "url": "assets/fyp/10-l1-quiz.jpg"
          },
          {
            "label": "Message sequence: original puzzle",
            "url": "assets/fyp/12-l2-sequence.jpg"
          },
          {
            "label": "Free exploration: original VR-360",
            "url": "assets/fyp/16-vr360.jpg"
          },
          {
            "label": "Original gameplay and poster",
            "url": "kellie.html"
          }
        ]
      },
      "overview": {
        "problem": "Traditional heritage tours offered limited interaction for young visitors.",
        "contribution": "Solo project: historical research, Blender modelling, Unity gameplay and VR interactions.",
        "outcome": "Built and tested a VR escape room that teaches heritage through play."
      },
      "title": "Echoes in Kellie's Castle",
      "subtitle": "A VR escape room inside a real Malaysian heritage site - my final year project, built solo from Blender vertices to Unity gameplay",
      "featuredPresentation": {
        "line": "A VR escape room inside a real Malaysian heritage site, built solo from Blender to Unity."
      },
      "period": "Jun 2024 - Dec 2025 - final year project, UTAR",
      "year": "2025",
      "status": "DONE",
      "category": "game",
      "featured": true,
      "problem": "Heritage sites like Kellie's Castle struggle to engage young visitors - traditional tours are passive, and virtual reality is barely used in Malaysian tourism. My FYP set out to prove that VR plus gamification can turn a historical site into an experience people want to explore and learn from.",
      "action": "Modelled Kellie's Castle in Blender from historical research - facade, semi-circular tower, staircases - then built the game in Unity (C#, OpenXR, XR Interaction Toolkit): three escape-room levels of story-driven puzzles (diary-piece quizzes, a message-sequence puzzle, candle-revealed hidden clues, a timed floor-plan jigsaw and a numpad lock) plus a free VR-360 exploration mode. Full VR interaction: teleportation, grabbable objects, haptic and audio feedback, snap or continuous turning, saved progress - running on Meta Quest 2, desktop and Android.",
      "outcome": "The FYP presentation records 25 system test cases, all marked PASS. In a Google Forms questionnaire with 10 participants, 90% gave the highest rating for increased interest and understanding of Kellie's Castle and heritage tourism.",
      "impact": "One person, one world: from Blender vertices to a shipped, tested VR experience - and proof that heritage can be taught through play.",
      "stack": [
        "Unity",
        "C#",
        "Blender",
        "OpenXR + XR Interaction Toolkit",
        "Meta Quest 2",
        "Agile"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "kellie-fyp",
        "src": "",
        "video": "",
        "poster": "assets/fyp/05-start-menu.jpg",
        "images": [
          "assets/fyp/01-blender-castle.jpg",
          "assets/fyp/02-blender-rear.jpg",
          "assets/fyp/03-blender-tower.jpg",
          "assets/fyp/04-blender-staircase.jpg",
          "assets/fyp/05-start-menu.jpg",
          "assets/fyp/06-options.jpg",
          "assets/fyp/07-about.jpg",
          "assets/fyp/08-level-select.jpg",
          "assets/fyp/09-l1-diary.jpg",
          "assets/fyp/10-l1-quiz.jpg",
          "assets/fyp/11-l2-find.jpg",
          "assets/fyp/12-l2-sequence.jpg",
          "assets/fyp/13-l3-jigsaw.jpg",
          "assets/fyp/14-l3-blueprint.jpg",
          "assets/fyp/15-l3-numpad.jpg",
          "assets/fyp/16-vr360.jpg"
        ]
      },
      "links": [
        {
          "label": "Enter the Castle - full experience",
          "url": "kellie.html"
        }
      ]
    },
    {
      "id": "do-pipeline",
      "caseStudy": {
        "sections": [
          {
            "label": "User need",
            "text": "The back-office team received scanned delivery orders as anonymous files. Checking receiving evidence, looking up the ERP order and filing each document required several manual steps."
          },
          {
            "label": "Requirements",
            "text": "The workflow needed to match each scan to its ERP record, apply delivery and receiving-evidence rules, and explain exceptions. In particular, a repeated delivery-order number had to be treated as a candidate duplicate, not proof of identical content: item or quantity details could differ."
          },
          {
            "label": "My decisions",
            "text": "I designed most of the architecture and business logic, using AI tools throughout development. For duplicate handling, I chose to compare document details rather than header fields alone. The tradeoff was explicit: retaining an extra copy creates review work, while discarding a genuinely different document can lose evidence. Uncertain comparisons were designed to retain copies for review. I kept ERP cross-checks and other business rules as separate inputs to the filing decision, and included a reason with each outcome in the run report."
          },
          {
            "label": "Validation",
            "text": "The portfolio's synthetic Document Mill includes a repeated-copy example and an updated-copy example, so reviewers can inspect distinct outcomes. A local scripted check confirms those illustrative examples' expected outcomes. The demo simplifies the production rules; it does not validate the production comparison algorithm or measure OCR accuracy."
          },
          {
            "label": "Outcome",
            "text": "I delivered the extraction, ERP checks, rule handling, document naming and filing, and run reporting as one workflow. Documents receive an explicit outcome and explanation, giving the team a focused route to review exceptions."
          }
        ]
      },
      "overview": {
        "problem": "Scanned delivery orders needed manual checking, ERP lookup, renaming and filing.",
        "contribution": "I designed most of the architecture and business logic, using AI tools throughout development.",
        "outcome": "Automates document classification and filing, with explicit outcomes and a route to review exceptions."
      },
      "title": "Delivery Order Intelligence Pipeline",
      "subtitle": "From anonymous scans to verified, correctly filed delivery orders.",
      "featuredPresentation": {
        "line": "From anonymous scans to verified, correctly filed delivery orders."
      },
      "period": "2026 - live in production",
      "year": "2026",
      "status": "LIVE",
      "category": "work",
      "featured": true,
      "problem": "Hundreds of scanned delivery orders arrived as anonymous scan files. Someone had to open each one, check the customer's chop and signature, look the order up in the ERP, rename the file and file it - slow, boring and error-prone.",
      "action": "Built an AI pipeline on a self-hosted automation platform: a vision LLM reads each scan (two-pass OCR with a fallback model), detects whether the customer box carries a valid chop or signature, cross-checks the order against the ERP, applies business rules (own-transport terms, handwritten overrides, duplicate full-content comparison), then renames and files the document and logs every decision.",
      "outcome": "Every scan is classified Success / Needs Review / Failed with a reason. A styled Excel run report is emailed after each run, and the team can re-trigger processing from a chat message.",
      "impact": "Automates document classification and filing, with explicit outcomes and a route to review exceptions.",
      "stack": [
        "n8n",
        "Claude vision models",
        "SharePoint & Graph API",
        "JavaScript",
        "ERP SQL"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "do-pipeline"
      },
      "links": []
    },
    {
      "id": "fifo-costing",
      "overview": {
        "problem": "Finance needed the cost of every sale traced to the stock batches it actually used, including stock that ran negative.",
        "contribution": "I built the FIFO costing in SQL Server: batch-level cost layers, oldest-first consumption, a real-or-average cost mode and negative-balance flags.",
        "outcome": "Reports trace each sale's cost to the batches it consumed, and flag stock that went negative and whether it recovered."
      },
      "title": "FIFO Inventory Costing",
      "subtitle": "Every sale costed from the stock batches it really used - oldest first",
      "period": "2026 - live in production",
      "year": "2026",
      "status": "LIVE",
      "category": "work",
      "featured": false,
      "problem": "Inventory cost had to follow stock batch by batch: which purchases each sale used up, at what price - and what happened when stock was sold before the system held enough of it.",
      "action": "Built the costing in SQL Server stored procedures and views. Each receipt becomes a batch layer with its own unit cost, sales consume the oldest batches first, and cost of goods sold is traced per batch and per transaction. Added a REAL / AVERAGE cost mode, kept unit costs consistent across location filters, and flagged where balances go negative and whether they recover. All logic lives in SQL; the SSRS reports only display it.",
      "outcome": "Cost of goods sold can be traced to the batches behind it in either cost mode, with negative stock flagged for follow-up instead of hidden.",
      "impact": "Makes each sale's cost traceable to the stock batches it consumed.",
      "stack": [
        "MSSQL",
        "Stored procedures & views",
        "Batch-level FIFO",
        "SSRS"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "fifo-costing"
      },
      "links": []
    },
    {
      "id": "forex-sync",
      "overview": {
        "problem": "Finance needed official exchange rates entered into the ERP each month.",
        "contribution": "I built the scheduled BNM-to-ERP workflow, including active-currency lookup, retries and missing-rate alerts.",
        "outcome": "The workflow retrieves and updates rates automatically, with a summary that identifies missing currencies for follow-up."
      },
      "title": "Central Bank Exchange Rate Sync",
      "subtitle": "Monthly forex rates flow from Bank Negara Malaysia into the ERP by themselves",
      "period": "2026 - live in production",
      "year": "2026",
      "status": "LIVE",
      "category": "work",
      "featured": false,
      "problem": "Month-end accounting needed official BNM exchange rates keyed into the ERP for every active currency - a manual, deadline-critical chore that could silently go wrong.",
      "action": "Built a scheduled workflow that discovers which currencies the ERP actually uses, pulls official rates from the BNM open API, retries across a morning window when the feed is late, writes the rates into the ERP, and emails a summary - flagging partial results loudly instead of failing silently.",
      "outcome": "Rates appear in the ERP on the 1st of every month before anyone is awake. Missing currencies trigger an alert instead of a silent gap.",
      "impact": "Automates the recurring retrieval and ERP update steps, with alerts for missing currencies.",
      "stack": [
        "n8n",
        "REST API",
        "MSSQL",
        "Timezone-safe scheduling"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "forex-sync"
      },
      "links": []
    },
    {
      "id": "notify-hub",
      "overview": {
        "problem": "Recipient changes required edits across separate workflows, and test notifications could reach ordinary users.",
        "contribution": "I built shared recipient routing, testing/live controls and email/Teams notification paths.",
        "outcome": "Recipient changes are managed centrally, while testing and live notification delivery follow separate rules."
      },
      "title": "Shared Notification Hub",
      "subtitle": "One routing brain decides who hears about which failure, and where it lands",
      "period": "2026 - live in production",
      "year": "2026",
      "status": "LIVE",
      "category": "work",
      "featured": false,
      "problem": "Every workflow had its own copy-pasted alert emails. Changing a recipient meant editing workflows one by one, and test noise reached real users.",
      "action": "Built a shared notification service every workflow reports into: recipients live in a SharePoint list the team edits (no code changes), each module has a testing/live stage gate so unfinished systems only email admins, alerts fan out to email with an automatic fallback sender, and critical ones also post cards into Teams.",
      "outcome": "One place to manage who gets notified. Flipping a module from testing to live is a data change, not a deployment.",
      "impact": "Centralises recipient routing and separates test notifications from live delivery.",
      "stack": [
        "n8n",
        "SharePoint lists",
        "Outlook + Gmail fallback",
        "Microsoft Teams",
        "Power Automate"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "notify-hub"
      },
      "links": []
    },
    {
      "id": "ssrs-monitor",
      "overview": {
        "problem": "Report-server failures depended on someone noticing and reporting the problem.",
        "contribution": "I built scheduled reachability checks, retry handling and timestamped failure alerts.",
        "outcome": "Repeated failed checks produce an admin alert with failure history, providing a repeatable investigation starting point."
      },
      "title": "Report Server Watchdog",
      "subtitle": "Scheduled report-server checks with retry and alerts",
      "period": "2026 - live in production",
      "year": "2026",
      "status": "LIVE",
      "category": "work",
      "featured": false,
      "problem": "When the SSRS reporting server went down, the first alert was an annoyed colleague. By then reports had been failing for hours.",
      "action": "Built a twice-daily reachability probe: it checks the report server, and on failure enters a patient retry loop (six retries, ten minutes apart) to ride out reboots before declaring an outage and emailing the admins with the failure history.",
      "outcome": "Checks report-server reachability and emails admins when repeated checks fail, with timestamps and failure history.",
      "impact": "Provides a repeatable failure-notification path.",
      "stack": [
        "n8n",
        "HTTP health probes",
        "Retry orchestration",
        "SSRS"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "ssrs-monitor"
      },
      "links": []
    },
    {
      "id": "ops-portal",
      "title": "Operations Portal with RBAC",
      "subtitle": "A single pane of glass for the automation fleet - each person sees only their modules",
      "period": "2026 - rolling out",
      "year": "2026",
      "status": "ROLLOUT",
      "category": "work",
      "featured": false,
      "problem": "Operations data lived in scattered lists and inboxes. Different teams needed different slices, and nobody needed everything.",
      "action": "Built a lightweight web portal over the automation fleet's data with group-based access control: users belong to groups, groups grant modules, and the UI assembles itself from what you are allowed to see. Data flows in through an automation bridge instead of direct credentials.",
      "outcome": "One URL for operations status. Adding a person is a group assignment, not a development task.",
      "impact": "Provides module-based access to operations information through one portal.",
      "stack": [
        "Python Flask",
        "SQLite",
        "RBAC design",
        "SharePoint bridge"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "ops-portal"
      },
      "links": []
    },
    {
      "id": "work-record",
      "title": "Work Record Automation",
      "subtitle": "Log achievements once - get branded slide decks and resumes generated for free",
      "period": "2026 - completed",
      "year": "2026",
      "status": "DONE",
      "category": "work",
      "featured": false,
      "problem": "Good work disappears if you do not write it down. Assembling review presentations and resumes from scratch every time wastes the effort twice.",
      "action": "Built a local web app where each piece of work is logged once with its screenshots and scripts. It rolls everything into an Excel summary, then generates branded PowerPoint decks - with an AI vision model choosing the best screenshots per slide - and exports a formatted resume from the same data.",
      "outcome": "A living achievement database that compiles itself into presentation and job-application material on demand.",
      "impact": "Generates presentation and résumé material from structured achievement records.",
      "stack": [
        "Python Flask",
        "python-pptx / docx",
        "Claude vision",
        "Multi-provider AI fallback"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "work-record"
      },
      "links": []
    },
    {
      "id": "student-routine-organizer",
      "title": "Student Routine Organizer",
      "subtitle": "A team-built routine web app - I owned the habit tracker, streaks and all",
      "period": "2025 - team of 4, UTAR",
      "year": "2025",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "Student life scatters across apps: workouts in one place, diary in another, money and habits nowhere. Our team of four set out to put a student's whole routine under one login.",
      "action": "A PHP + MySQL web application on a 3-tier architecture with shared authentication and an admin area, one module per member. I built the Habit Tracker end to end: habits with category, frequency and regular-or-timer type; mark/unmark today with streak tracking; a weekly progress bar; timer habits that log themselves when stopped; a history log; and search plus filters across name, category and status.",
      "outcome": "Four modules - habits, exercise, diary and money tracking - working as one coherent app, plus an admin dashboard with user management and backups.",
      "impact": "Building my slice of a system that has to fit three other people's slices - the useful kind of teamwork practice.",
      "stack": [
        "PHP",
        "MySQL",
        "3-tier architecture",
        "HTML / CSS",
        "Team of 4"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "routine-habits"
      },
      "links": [
        {
          "label": "GitHub",
          "url": "https://github.com/Junhui20/Student-Routine-Organizer"
        }
      ]
    },
    {
      "id": "mindharmony",
      "title": "MindHarmony",
      "subtitle": "An Android mental-health companion with an AI support chatbot",
      "period": "2025 - team project, UTAR",
      "year": "2025",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "University stress is real and support is not always within reach - we wanted a companion that lives in your pocket and never judges.",
      "action": "A native Android app in Java: an AI emotional-support chatbot with selectable companion characters, mood tracking with an emoji journal and calendar view, guided mindfulness sessions (meditation, focus, relax, study and timer modes), a personalised wellness plan and reminder notifications - with moods and activities stored locally in SQLite.",
      "outcome": "A working mental-wellness companion covering chat, tracking and mindfulness in one app.",
      "impact": "Technology that looks after the user, not just the task.",
      "stack": [
        "Java",
        "Android",
        "SQLite",
        "AI chatbot"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "mindharmony"
      },
      "links": [
        {
          "label": "GitHub",
          "url": "https://github.com/WeeXinnn/mindHarmony"
        }
      ]
    },
    {
      "id": "ai-waste-sorting",
      "title": "Eco-Assistant - AI Waste Sorting",
      "subtitle": "Snap a photo of your trash, learn how to recycle it and what it is worth",
      "period": "2024 - 5-day AI in Application Design training",
      "year": "2024",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "Most people cannot tell what is recyclable, let alone what it is worth - so everything ends up in one bin.",
      "action": "In a five-day AI application training during my UTAR degree, our team of four built a Streamlit assistant: ask recycling questions in chat, or upload a photo of waste and a vision model classifies the material, explains how to recycle or reuse it and quotes market prices in MYR; a second model suggests recycling centres near the location you enter.",
      "outcome": "A working AI web assistant - chat, image analysis, price lookup and centre suggestions - shipped inside the five-day window.",
      "impact": "Proof of how fast an idea can become a usable AI product.",
      "stack": [
        "Python",
        "Streamlit",
        "Gemini vision",
        "OpenAI API"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "eco-sort"
      },
      "links": [
        {
          "label": "GitHub",
          "url": "https://github.com/jooyeechang/AIwastesortingsystem"
        }
      ]
    },
    {
      "id": "ar-fire-extinguisher",
      "title": "AR Fire Extinguisher",
      "subtitle": "Point your phone at a marker and a CO2 extinguisher appears in the room",
      "period": "2025 - UTAR coursework",
      "year": "2025",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "Most people have never held a fire extinguisher - the steps live on posters nobody reads until the day they matter.",
      "action": "A marker-based mobile AR app in Unity (AR Foundation on ARCore / ARKit): point the camera at a printed marker and a realistically scaled CO2 extinguisher spawns in front of you. On-screen buttons rotate it, a parts mode highlights the pin, handle and hose with descriptions, world-space panels explain which fire classes CO2 handles - and which it must never touch - a spray button plays the discharge effect, and a spatial-audio walkthrough talks through pull, aim, squeeze, sweep. Tested on Android.",
      "outcome": "A pocket AR trainer that turns one printed marker into a hands-on extinguisher lesson.",
      "impact": "The same conviction as my FYP: serious skills stick better when they are learned through play.",
      "stack": [
        "Unity",
        "AR Foundation (ARCore / ARKit)",
        "C#",
        "Visual Scripting",
        "Android"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "ar-fire-tabs",
        "video": "assets/ar/ar-fire-demo.mp4",
        "poster": "assets/ar/ar-fire-demo-poster.jpg",
        "portrait": true
      },
      "links": []
    },
    {
      "id": "vr-fire-extinguisher",
      "title": "Fire Extinguisher Training - VR Simulation",
      "subtitle": "Grab a virtual CO2 extinguisher and put out a factory fire - properly",
      "period": "2025 - UTAR coursework, team project",
      "year": "2025",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "Real extinguisher drills are expensive, messy and rarely repeatable - most people get one try, years ago, if at all.",
      "action": "A VR training simulation in Unity with the XR Interaction Toolkit, set in a factory scene: grab the CO2 extinguisher with your controller and hold the trigger to spray - particles, hissing audio, a nozzle collider doing the real work. Fires are simulated properly too: each fire source has health, shrinks as you hit it at the base, and can regrow if you stop too early, with a progress bar tracking the extinguish.",
      "outcome": "A resettable virtual scene for practising extinguisher interactions without using real fire.",
      "impact": "VR as a training tool, not just entertainment.",
      "stack": [
        "Unity",
        "XR Interaction Toolkit",
        "C#",
        "VR"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "vr-extinguisher"
      },
      "links": []
    },
    {
      "id": "math-adventure",
      "title": "Math Adventure",
      "subtitle": "A Flutter app that turns primary-school math into a game",
      "period": "2025 - UTAR coursework",
      "year": "2025",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "Math drills are the homework everyone avoids - practice only works if children actually want to keep going.",
      "action": "A cross-platform Flutter app for early arithmetic, each skill wrapped as its own game module behind a kid-friendly home screen: compare numbers (greater or less), compose numbers through addition and subtraction, order numbers ascending and descending, and practise number bonds.",
      "outcome": "Math practice that feels like playing, not studying - one codebase running on Android, iOS and the web.",
      "impact": "Learning through play, the same theme that grew into my FYP.",
      "stack": [
        "Flutter",
        "Dart",
        "Android / iOS / Web"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "math-adventure"
      },
      "links": []
    },
    {
      "id": "stock-management",
      "title": "Stock Management System",
      "subtitle": "A JavaFX desktop app that keeps appliance stock in order",
      "period": "2024 - UTAR coursework (OOP)",
      "year": "2024",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "The assignment: manage a store's appliance inventory properly - with real object-oriented design, not a spreadsheet.",
      "action": "A JavaFX desktop application with user login and an object-oriented product model: air conditioners, blenders, refrigerators, smartphones and TVs all extending one Product base class, displayed in live observable table views with sorting and filtering, plus dialogs for stocking in, selling and editing products.",
      "outcome": "A complete CRUD desktop app that demonstrates inheritance and polymorphism doing actual work.",
      "impact": "OOP fundamentals applied to something that behaves like a real tool.",
      "stack": [
        "Java",
        "JavaFX",
        "OOP design"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "stockfx"
      },
      "links": [
        {
          "label": "GitHub",
          "url": "https://github.com/xueenng/Stock_Management_System"
        }
      ]
    },
    {
      "id": "fruit-stall-inventory",
      "title": "Fruit Stall Inventory System",
      "subtitle": "A C++ console system that keeps a fruit stall stocked and profitable",
      "period": "2023 - UTAR coursework",
      "year": "2023",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "A fruit stall lives or dies by knowing what is in stock and what it cost - the exercise was to build that bookkeeping from scratch.",
      "action": "A menu-driven C++ console application managing fruit inventory and cost-of-goods records, persisted to files so the stall's data survives between sessions - stocking, selling and reporting flows included.",
      "outcome": "A self-contained inventory manager in a single well-structured C++ program.",
      "impact": "File-based persistence and structured console UX before any framework did it for me.",
      "stack": [
        "C++",
        "File I/O",
        "Console UI"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "fruit-stall"
      },
      "links": [
        {
          "label": "GitHub",
          "url": "https://github.com/xueenng/Fruit-Stall-Inventory-Management-System"
        }
      ]
    },
    {
      "id": "food-ordering",
      "title": "Food Ordering System",
      "subtitle": "A 17-table Oracle database design for a food-ordering business",
      "period": "2024 - team of 4, UTAR (database course)",
      "year": "2024",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "Behind every food-ordering app is a relational model that has to get people, menus, orders and payments exactly right.",
      "action": "An Oracle SQL group assignment: a 17-table relational design built on supertype/subtype modelling - one PERSON hierarchy branching into managers, contract and part-time employees; customers split into members (with membership levels) and guests - plus orders, order items, a categorised food catalogue and payments, with the SQL scripts to create and query all of it.",
      "outcome": "A normalised, constraint-complete schema covering the full ordering flow from customer to payment.",
      "impact": "The SQL foundation I now use daily in ERP and reporting work.",
      "stack": [
        "Oracle SQL",
        "ER modelling",
        "Supertype / subtype design"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "food-ordering"
      },
      "links": []
    },
    {
      "id": "library-student-management",
      "title": "Library Student Management System",
      "subtitle": "A C++ library system on a hand-built linked list - overdues computed the hard way",
      "period": "2023 - UTAR coursework (data structures)",
      "year": "2023",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "A library needs to know its members, what they borrowed and when it is due - and the assignment forbade ready-made containers.",
      "action": "C++ coursework built on hand-written data structures: a custom linked list holds students and their borrowed books, records load from and save back to text files, and due dates run on Julian-day calendar math to flag overdue books and warned students - plus search, borrowing statistics and who-else-borrowed-this-book queries through a menu-driven, input-validated CLI.",
      "outcome": "A complete library records system where every data structure underneath is mine.",
      "impact": "Date math and pointer discipline learned the honest way.",
      "stack": [
        "C++",
        "Custom linked list",
        "File I/O",
        "Julian-day date math"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "library-loans"
      },
      "links": []
    },
    {
      "id": "student-record-bst",
      "title": "Student Records on a Binary Search Tree",
      "subtitle": "Data structures from scratch: a BST that files student records",
      "period": "2024 - UTAR coursework (data structures)",
      "year": "2024",
      "status": "DONE",
      "category": "academic",
      "featured": false,
      "problem": "The point was not to store student records - it was to build, by hand, the data structures that store them.",
      "action": "Implemented the structures from scratch in C++: a binary search tree holding student records with insert, search and traversals, plus a hand-rolled queue for level-order walks - loaded from file through a menu-driven CLI with validated input.",
      "outcome": "A working BST-backed records program with no library containers doing the heavy lifting.",
      "impact": "Knowing what a tree costs because I have paid for it in pointers.",
      "stack": [
        "C++",
        "Binary search tree",
        "Custom queue"
      ],
      "exhibit": {
        "type": "demo",
        "demo": "bst-records"
      },
      "links": [
        {
          "label": "GitHub",
          "url": "https://github.com/xueenng/Student_Record_BST"
        }
      ]
    }
  ],
  "skills": [
    {
      "group": "Data & Reporting",
      "chest": "chest-data-reporting",
      "blurb": "Where the numbers come from, and how they end up readable.",
      "core": [
        { "name": "SQL / SSMS", "card": "card2_sql_ssms", "note": "Queries, stored procedures, tuning" },
        { "name": "SSRS", "card": "card2_ssrs", "note": "Scheduled report-server delivery" },
        { "name": "Power BI", "card": "card2_power_bi", "note": "Dashboards and visual analysis" },
        { "name": "QNE", "card": "card2_qne", "note": "The live ERP the reports read" },
        { "name": "Excel", "card": "card2_excel", "note": "Driven by COM and openpyxl" },
        { "name": "FIFO Stock Valuation", "card": "card4_fifo_stock_valuation", "note": "The costing method behind stock reporting" }
      ],
      "also": [
        { "name": "AutoCount", "card": "card2_autocount", "note": "Accounting and POS system testing" },
        { "name": "Epicor ERP", "card": "card2_epicor_erp", "note": "Enterprise system testing and UAT" },
        { "name": "Word", "card": "card2_word", "note": "Documents generated to a house style" },
        { "name": "PowerPoint", "card": "card2_powerpoint", "note": "Decks generated to brand" }
      ]
    },
    {
      "group": "Automation",
      "chest": "chest-automation",
      "blurb": "What keeps the back office running without me.",
      "core": [
        { "name": "n8n", "card": "card2_n8n", "note": "Self-hosted workflow platform" },
        { "name": "PowerShell", "card": "card4_powershell", "note": "Scripting the Windows estate" },
        { "name": "Office COM", "card": "card4_office_com", "note": "Driving Word and Excel from code" },
        { "name": "REST APIs", "card": "card4_rest_apis", "note": "Integration and connectivity" },
        { "name": "Microsoft Graph", "card": "card4_microsoft_graph", "note": "SharePoint and mail access" },
        { "name": "SharePoint", "card": "card2_sharepoint", "note": "Document storage and worklists" }
      ],
      "also": [
        { "name": "Docker", "card": "card2_docker", "note": "Containerised self-hosting" },
        { "name": "Power Automate", "card": "card2_power_automate", "note": "Cloud process automation" },
        { "name": "Power Apps", "card": "card2_power_apps", "note": "Internal form front-ends" },
        { "name": "Teams", "card": "card2_teams", "note": "Where the alerts land" }
      ]
    },
    {
      "group": "Programming",
      "chest": "chest-programming",
      "blurb": "The languages I reach for to build the rest.",
      "core": [
        { "name": "Python", "card": "card3_python", "note": "Pipelines, tooling, data work" },
        { "name": "JavaScript", "card": "card3_javascript", "note": "Browser interfaces and demos" },
        { "name": "C#", "card": "card3_csharp", "note": "Unity gameplay and tooling" },
        { "name": "HTML / CSS", "card": "card3_html_css", "note": "Hand-built layouts and scenes" },
        { "name": "GitHub", "card": "card2_github", "note": "Version control and releases" }
      ],
      "also": [
        { "name": "Java", "card": "card3_java", "note": "Object-oriented coursework" },
        { "name": "C++", "card": "card3_cpp", "note": "Systems and algorithms" },
        { "name": "C", "card": "card3_c", "note": "Fundamentals" },
        { "name": "PHP", "card": "card3_php", "note": "Server-side web work" },
        { "name": "Flutter", "card": "card3_flutter", "note": "Cross-platform mobile builds" }
      ]
    },
    {
      "group": "AI Engineering",
      "chest": "chest-ai-engineering",
      "blurb": "Making models do real work, reliably.",
      "core": [
        { "name": "LLM Vision OCR", "card": "card3_ocr", "note": "Reading scanned documents" },
        { "name": "Prompt Engineering", "card": "card4_prompt_engineering", "note": "Consistent, structured output" },
        { "name": "AI Fallback Chains", "card": "card4_ai_fallback_chains", "note": "A second model when the first fails" },
        { "name": "Claude", "card": "card3_claude", "note": "Primary reasoning model" }
      ],
      "also": [
        { "name": "ChatGPT", "card": "card3_chatgpt", "note": "Drafting and comparison" },
        { "name": "OpenAI", "card": "card3_openai", "note": "API access" },
        { "name": "Gemini", "card": "card3_gemini", "note": "Alternate vision model" },
        { "name": "AI", "card": "card2_ai", "note": "Applied machine learning generally" }
      ]
    },
    {
      "group": "Game & 3D",
      "chest": "chest-game-3d",
      "blurb": "The interactive side, from coursework to shipped demos.",
      "core": [
        { "name": "Unity", "card": "card2_unity", "note": "Game and AR application engine" },
        { "name": "VR", "card": "card3_vr", "note": "Immersive interaction design" },
        { "name": "AR", "card": "card3_ar", "note": "Marker-based mobile AR training" },
        { "name": "Puzzle & Level Design", "card": "card4_puzzle_level_design", "note": "Pacing, hinting, difficulty" }
      ],
      "also": [
        { "name": "Blender", "card": "card2_blender", "note": "3D modelling and asset prep" },
        { "name": "Android", "card": "card3_android", "note": "The mobile build target" },
        { "name": "Canva", "card": "card2_canva", "note": "Quick visual assets" }
      ]
    },
    {
      "group": "Languages",
      "chest": "chest-languages",
      "blurb": "How I work with people across the floor.",
      "core": [
        { "name": "English", "card": "card4_english", "note": "Professional working proficiency" },
        { "name": "Malay", "card": "card4_malay", "note": "Conversational" },
        { "name": "Mandarin", "card": "card4_mandarin", "note": "Native" },
        { "name": "Cantonese", "card": "card4_cantonese", "note": "Native" }
      ],
      "also": []
    }
  ],
  "timeline": [
    {
      "period": "Mar 2026 - Present",
      "role": "Business System Analyst",
      "highlight": "Production automation · SQL reporting",
      "org": "Golden Pet Industries Sdn Bhd, Ipoh",
      "place": "Ipoh",
      "points": [
        "Own the company's self-hosted automation platform end to end",
        "Shipped the AI delivery-order pipeline, exchange-rate sync, notification hub and report-server watchdog into production",
        "Design SQL / SSRS reporting: FIFO stock valuation, month-end stock reports, anomaly detection"
      ]
    },
    {
      "period": "Oct 2024 - Jan 2025",
      "role": "IT Intern",
      "highlight": "Requirements · Testing · UAT",
      "org": "Chuan Sin Sdn Bhd (Spritzer group), Taiping",
      "place": "Taiping",
      "points": [
        "Coordinated with external vendors on AutoCount setup - requirement clarification, system testing, deployment readiness",
        "System testing across AutoCount POS, Accounting and Epicor; cleaned and reorganised the stock master list",
        "Wrote requirement documents (DRD) and Test Execution Reports supporting UAT and knowledge transfer",
        "Business process analysis - identified inefficiencies and proposed system-supported improvements"
      ]
    },
    {
      "period": "2023 - 2026",
      "role": "B.CS (Honours), Computer Science",
      "highlight": "Computer science · VR development",
      "org": "Universiti Tunku Abdul Rahman (UTAR)",
      "place": "Kampar",
      "points": [
        "President's List for 2 semesters and Dean's List for 4 semesters; awarded the China Ambassador Scholarship (2024)",
        "Final year project: Echoes in Kellie's Castle - a VR escape room of the real heritage site, modelled in Blender and built in Unity",
        "Focus on business systems and applied AI"
      ]
    },
    {
      "period": "2021 - 2022",
      "role": "Foundation in Science",
      "highlight": "Merit scholarship · Academic excellence",
      "org": "Xiamen University Malaysia",
      "place": "Sepang",
      "points": [
        "Merit Scholarship for the Foundation in Science programme",
        "Director's Commendation for Academic Excellence, August 2022 trimester"
      ]
    },
    {
      "period": "2016 - 2020",
      "role": "SPM - Malaysian Certificate of Education",
      "highlight": "10 As at SPM",
      "org": "SMJK Perempuan Perak, Ipoh",
      "place": "Ipoh",
      "points": [
        "10 As (3A+, 4A, 3A-)"
      ]
    }
  ],
  "achievementEras": {
    "work": {
      "label": "Working world",
      "caption": "Golden Pet Industries Sdn Bhd - 2026 to present"
    },
    "university": {
      "label": "University",
      "caption": "B.CS (Honours), Universiti Tunku Abdul Rahman"
    },
    "foundation": {
      "label": "Foundation",
      "caption": "Foundation in Science, Xiamen University Malaysia"
    },
    "secondary": {
      "label": "Secondary school",
      "caption": "SMJK Perempuan Perak, Ipoh"
    },
    "primary": {
      "label": "Primary school",
      "caption": "Where it all started"
    }
  },
  "achievements": [
    {
      "id": "ach-presidents-list",
      "title": "President's List - 2 semesters",
      "org": "UTAR",
      "year": "2023",
      "era": "university",
      "category": "academic",
      "description": "The university's highest per-semester academic honour.",
      "image": ""
    },
    {
      "id": "ach-deans-list",
      "title": "Dean's List - 4 semesters",
      "org": "UTAR",
      "year": "2023 - 2025",
      "era": "university",
      "category": "academic",
      "description": "Earned for consistently ranking among the top-performing students.",
      "image": ""
    },
    {
      "id": "ach-china-ambassador",
      "title": "China Ambassador Scholarship",
      "org": "UTAR",
      "year": "2024",
      "era": "university",
      "category": "academic",
      "description": "Competitive scholarship awarded in recognition of academic excellence.",
      "image": ""
    },
    {
      "id": "ach-aws-cloud",
      "title": "AWS Cloud Foundations",
      "org": "AWS",
      "year": "2024",
      "era": "university",
      "category": "certification",
      "description": "Cloud computing fundamentals - services, architecture, security and pricing.",
      "image": ""
    },
    {
      "id": "ach-ai-app-design",
      "title": "AI in Application Design",
      "org": "UTAR",
      "year": "2024",
      "era": "university",
      "category": "certification",
      "description": "Completed the five-day intensive and shipped the Eco-Assistant AI waste-sorting app with a team of four.",
      "image": ""
    },
    {
      "id": "ach-muet",
      "title": "MUET Band 4.5",
      "org": "Malaysian University English Test",
      "year": "2025",
      "era": "university",
      "category": "certification",
      "description": "Operating comfortably in professional English - reading, writing, listening and speaking.",
      "image": ""
    },
    {
      "id": "ach-tech4good",
      "title": "Tech 4 Good Challenge",
      "org": "",
      "year": "2024 -2025",
      "era": "university",
      "category": "cocurricular",
      "description": "Certificate of Participation - putting technology to work for social good.",
      "image": ""
    },
    {
      "id": "ach-xmum-merit",
      "title": "Merit Scholarship",
      "org": "Xiamen University Malaysia",
      "year": "2021",
      "era": "foundation",
      "category": "academic",
      "description": "Awarded an entry scholarship for the Foundation in Science programme in recognition of outstanding SPM results.",
      "image": ""
    },
    {
      "id": "ach-xmum-commendation",
      "title": "Director's Commendation for Academic Excellence",
      "org": "Xiamen University Malaysia",
      "year": "2022",
      "era": "foundation",
      "category": "academic",
      "description": "Commended for academic excellence in the August 2022 trimester.",
      "image": ""
    },
    {
      "id": "ach-xmum-helper",
      "title": "Student Helper - Orientation & Registration",
      "org": "Xiamen University Malaysia",
      "year": "2022",
      "era": "foundation",
      "category": "volunteering",
      "description": "Guided new students through registration day - forms, handbooks and campus directions.",
      "image": ""
    },
    {
      "id": "ach-spm",
      "title": "SPM: 10 As (3A+, 4A, 3A-)",
      "org": "SMJK Perempuan Perak",
      "year": "2020",
      "era": "secondary",
      "category": "academic",
      "description": "Straight As across all ten subjects in the Malaysian Certificate of Education.",
      "image": ""
    },
    {
      "id": "ach-1119",
      "title": "1119 (GCE-O) English - 1A",
      "org": "",
      "year": "2020",
      "era": "secondary",
      "category": "certification",
      "description": "Top grade in the O-Level-equivalent English paper.",
      "image": ""
    }
  ],
  "contact": {
    "message": "The fastest way to see what I do is to run any project above - or wander through the castle gallery. If you would like the same kind of systems (or worlds) in your team, send a letter my way.",
    "cta": "Send me a letter"
  },
  "footer": "Hand-built with plain HTML, CSS and JavaScript - no frameworks, no build step, edited live from the site itself. There is one secret in here for those who remember the code.",
  "resume": {
    "headline": "Business System Analyst | Applied AI & Automation",
    "graduation": "Graduated January 2026",
    "objective": "Business System Analyst at Golden Pet Industries with experience in AI document automation, ERP integrations, SQL/SSRS reporting and system testing. I translate business needs into practical workflows, document requirements and support reliable day-to-day operations.",
    "experience": [
      {
        "role": "Business System Analyst",
        "org": "Golden Pet Industries Sdn Bhd, Ipoh",
        "period": "Mar 2026 - Present",
        "bullets": [
          "Own the company's self-hosted automation platform end to end",
          "Shipped the AI delivery-order pipeline, exchange-rate sync, notification hub and report-server watchdog into production",
          "Design SQL / SSRS reporting: FIFO stock valuation, month-end stock reports, anomaly detection"
        ]
      },
      {
        "role": "Information Technology Intern",
        "org": "Chuan Sin Sdn Bhd, Taiping, Perak",
        "period": "Oct 2024 - Jan 2025",
        "bullets": [
          "Coordinated with external vendors during AutoCount system setup and configuration, supporting requirement clarification, system testing, and deployment readiness.",
          "Cleaned and reorganised stock master data to improve data accuracy and management.",
          "Prepared system documentation, including Document Requirement Documents (DRD) and Test Execution Reports, supporting system validation, user acceptance testing (UAT), and knowledge transfer.",
          "Assisted in business process analysis and workflow optimisation by identifying operational inefficiencies and proposing system-supported improvements aligned with business requirements."
        ]
      }
    ],
    "projects": [
      {
        "id": "vr-escape-room",
        "title": "Echoes in Kellie's Castle: A Virtual Escape Room",
        "period": "Jun 2024 - Dec 2025",
        "bullets": [
          "Conducted requirement analysis and translated learning objectives into system features for a VR-based heritage tourism application.",
          "Designed system flow, use cases, and user interaction logic to support immersive learning.",
          "Performed user acceptance testing (UAT) and analyzed feedback to evaluate system effectiveness."
        ]
      },
      {
        "id": "student-routine-organizer",
        "title": "Student Routine Organizer",
        "period": "Jul 2025 - Aug 2025",
        "bullets": [
          "Analyzed user and functional requirements and translated them into system workflows and database design.",
          "Designed and implemented CRUD operations and SQL reporting queries to track routines such as expenses, habits, and exercise.",
          "Developed a 3-tier architecture system using PHP and MySQL, ensuring separation of presentation, business logic, and data layers."
        ]
      }
    ],
    "education": [
      {
        "degree": "Bachelor of Computer Science (Honours)",
        "org": "Universiti Tunku Abdul Rahman",
        "period": "Jan 2023 - Jan 2026",
        "note": "President's List Award & Dean's List Award (First Class Honours)"
      },
      {
        "degree": "Foundation in Science",
        "org": "Xiamen University Malaysia",
        "period": "Dec 2021 - Dec 2022",
        "note": "Director's Commendation for Academic Excellence, August 2022 Trimester"
      },
      {
        "degree": "Malaysian Certificate of Education (SPM)",
        "org": "Sekolah Menengah Jenis Kebangsaan Perempuan Perak",
        "period": "Jan 2016 - Dec 2020",
        "note": "10 As (3A+, 4A, 3A-)"
      }
    ],
    "additional": [
      {
        "label": "Technical Skills",
        "value": "Java, C++, C#, Python, HTML, SQL, Microsoft Office Suite, AutoCount, Draw.io, Blender, Unity"
      },
      {
        "label": "Certifications",
        "value": "AWS Cloud Foundations, Malaysian University English Test (Band 4.5)"
      },
      {
        "label": "Languages",
        "value": "English, Malay, Mandarin, Cantonese"
      },
      {
        "label": "Awards / Activities",
        "value": "AI in Application Design Certificate of Completion, Tech 4 Good Challenge Certificate of Participation"
      }
    ]
  }
};
