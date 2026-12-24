# RefundGuard prototype

## Run locally
```bash
npm install
npm run dev
```

## Build for deployment
```bash
npm run build
```

## Prototype notes
- Uses synthetic VoltEdge Store data.
- The assessment engine is transparent demo logic, not a trained or validated fraud model.
- The assessment recommends one primary next action. Merchants can follow it or open the independent decision controls to approve, deny, or escalate.
- Case decisions are saved in browser localStorage for this prototype. They are local to the browser and are not shared across users/devices.
- No live Razorpay, ecommerce, logistics, or payment integrations are connected.
