
#set page(
  paper: "a4",
  margin: (x: 2cm, y: 2.5cm),
  fill: rgb("#0b0f19"),
  header: align(right)[
    #text(fill: rgb("#38bdf8"), size: 9pt, weight: "bold")[ZYVENOX LAB — DIGITAL SYSTEMS STUDIO]
  ],
  footer: [
    #place(top, line(length: 100%, stroke: 0.5pt + rgb("#1e293b")))
    #pad(top: 8pt)[
      #grid(
        columns: (1fr, 1fr),
        text(fill: rgb("#94a3b8"), size: 8pt)[Confidential & Proprietary — Enterprise Engineering],
        align(right, text(fill: rgb("#38bdf8"), size: 8pt)[https://zyvenox-lab.manus.space])
      )
    ]
  ]
)

#set text(
  font: ("Inter", "Helvetica", "Arial"),
  size: 11pt,
  fill: rgb("#f8fafc")
)

#set par(
  leading: 0.8em,
  spacing: 1.2em,
  justify: true
)

// Title Banner
#align(center)[
  #block(
    fill: rgb("#0f172a"),
    inset: 24pt,
    radius: 8pt,
    stroke: 1pt + rgb("#1e293b"),
    width: 100%,
    [
      #text(fill: rgb("#38bdf8"), size: 10pt, weight: "bold", tracking: 2pt)[INDEPENDENT TECHNOLOGY STUDIO]
      #v(8pt)
      #text(fill: rgb("#ffffff"), size: 26pt, weight: "bold")[Architecting the Future of Enterprise Systems]
      #v(12pt)
      #text(fill: rgb("#94a3b8"), size: 12pt)[Full-Stack Engineering · Military-Grade Cybersecurity · Autonomous AI Systems]
    ]
  )
]

#v(16pt)

== Executive Overview

Zyvenox Lab is an independent premier technology studio specializing in high-performance digital systems. We architect resilient full-stack applications, robust cybersecurity infrastructures, and autonomous artificial intelligence solutions for ambitious enterprises, high-growth startups, and visionary technical founders. Our rigorous engineering standards combine cutting-edge UI/UX design with fault-tolerant cloud deployments.

#v(12pt)

== Core Technical Capabilities

#grid(
  columns: (1fr, 1fr),
  gutter: 20pt,
  [
    #block(
      fill: rgb("#111827"),
      inset: 16pt,
      radius: 6pt,
      stroke: 0.5pt + rgb("#1f2937"),
      [
        #text(fill: rgb("#38bdf8"), size: 12pt, weight: "bold")[Full-Stack Engineering]
        #v(6pt)
        #text(fill: rgb("#cbd5e1"), size: 10pt)[
          We build high-performance, responsive web architectures using React 19, TypeScript, and Node.js. Deployed seamlessly on AWS EC2 and RDS with local-only media management, encrypted client portals, and sub-45ms global latencies.
        ]
      ]
    )
  ],
  [
    #block(
      fill: rgb("#111827"),
      inset: 16pt,
      radius: 6pt,
      stroke: 0.5pt + rgb("#1f2937"),
      [
        #text(fill: rgb("#38bdf8"), size: 12pt, weight: "bold")[Cybersecurity & Resilience]
        #v(6pt)
        #text(fill: rgb("#cbd5e1"), size: 10pt)[
          Military-grade penetration testing, zero-trust access controls, WebAuthn passkey authentication, and cryptographic session management designed to withstand sophisticated threat vectors and ensure total data privacy.
        ]
      ]
    )
  ]
)

#v(12pt)

#block(
  fill: rgb("#111827"),
  inset: 16pt,
  radius: 6pt,
  stroke: 0.5pt + rgb("#1f2937"),
  width: 100%,
  [
    #text(fill: rgb("#38bdf8"), size: 12pt, weight: "bold")[Autonomous AI Systems & Intelligent Workflows]
    #v(6pt)
    #text(fill: rgb("#cbd5e1"), size: 10pt)[
      We integrate custom generative AI pipelines, intelligent conversational assistants, and automated requirement-intake engines that pre-fill cost estimators and streamline client onboarding. Backed by real-time visitor analytics, custom date-range telemetry, and interactive milestone progress tracking.
    ]
  ]
)

#v(16pt)

== Verified Performance & Success Rate

#table(
  columns: (1fr, 1fr, 1fr),
  inset: 12pt,
  stroke: 0.5pt + rgb("#1e293b"),
  fill: (col, row) => if row == 0 { rgb("#0f172a") } else { rgb("#111827") },
  [#text(fill: rgb("#38bdf8"), weight: "bold")[Uptime SLA]],
  [#text(fill: rgb("#38bdf8"), weight: "bold")[API Latency]],
  [#text(fill: rgb("#38bdf8"), weight: "bold")[Security Standard]],
  [#text(fill: rgb("#ffffff"))[99.99% Guaranteed]],
  [#text(fill: rgb("#ffffff"))[< 45ms Global]],
  [#text(fill: rgb("#ffffff"))[Zero-Trust / Passkeys]]
)

#v(20pt)

#align(center)[
  #block(
    fill: rgb("#0ea5e9"),
    inset: (x: 24pt, y: 14pt),
    radius: 6pt,
    [
      #text(fill: rgb("#ffffff"), weight: "bold", size: 12pt)[Ready to Build Beyond Possible?]
      #v(4pt)
      #text(fill: rgb("#e0f2fe"), size: 10pt)[Connect with our engineering team at zyvenox-lab.manus.space]
    ]
  )
]
