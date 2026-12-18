# Trueread

Website and **Proposals** app for Trueread (trueread.com.au).

- `/` marketing site: Proposals, Property, Weather, Custom, Law, guides
- `/app` Proposals: templates, section library, in-place editor, inventory, team, integrations, notifications
- `/view#…` the client's view of a shared proposal (the proposal travels inside the link)

Next.js 16, React 19, Tailwind 4. Everything in the app is stored in the browser (`localStorage`, keys prefixed `trueread:`) until accounts are added.

```bash
npm install
npm run dev
```
