# DevTrack
MERN DevOps dashboard. Monitoring figures and seeded records are **demonstration data**.

## Run locally
Needs Node 20+ and MongoDB running locally (or an Atlas URI).

    npm install
    cp server/.env.example server/.env    # set JWT_SECRET and DEMO_PASSWORD
    npm run seed
    npm run dev

Open http://localhost:5173 and sign in as `demo@devtrack.local`.
Run `npm test` and `npm run build` to check the project.

## Extending
- ECS: write records to `Deployment` with `source: 'ecs'`.
- CloudWatch: write to `InfrastructureMetric` with `source: 'cloudwatch'`, then remove the "simulated" labels.

## Not yet included
Environment selector in the top bar, notification and appearance preferences, account deletion, deployment status updates, deployment timeline, frontend component tests and database integration tests.
