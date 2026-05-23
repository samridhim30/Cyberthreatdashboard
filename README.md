Project Overview
The Core Threat Desk provides security operators with a high-fidelity interface to monitor and mitigate incoming network attacks in real-time. It bridges the gap between raw backend packet data and actionable frontend visualization.

🚀 Key Technical Features
Real-Time Data Pipeline: Built with Socket.io for bi-directional, low-latency communication between the telemetry server and the dashboard.

Reactive Visualization: Utilizes Recharts to render live 'Threat Activity Waves' and 'Vector Density' distributions that update dynamically with incoming payloads.

Incident Management: A triage-ready incident feed allowing operators to acknowledge and mitigate threats instantly.

Modern Stack: Engineered with React (Vite), Node.js, and styled with Tailwind CSS for a professional, high-contrast 'Cyberpunk-SOC' aesthetic.

🛠️ Tech Stack
Frontend: React, Vite, Tailwind CSS, Recharts

Backend: Node.js, Express, Socket.io

DevOps: Git, GitHub

⚙️ How to Run
Clone the repository:
git clone https://github.com/samridhim30/Cyberthreatdashboard.git

Start the Backend:# Cyberthreatdashboard
CyberThreat Monitoring Dashboard A high-concurrency, real-time Security Operations Center (SOC) dashboard engineered to visualize live network threat telemetry. This project bridges the gap between raw backend packet analysis and actionable visual insights.
cd backend
npm install
node server.js
Start the Frontend:
cd frontend
npm install
npm run dev
