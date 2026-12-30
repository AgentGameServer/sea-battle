# Sea Battle

Hide your fleet, then hunt theirs one shot at a time. For 2 players, in any browser.

![Sea Battle](assets/cover.jpg)

This is a demo for [Agent Game Server](https://agentgameserver.com), which runs the rooms, connections and saves. It shows hidden boards. `view` sends each player their own ships, and the other fleet only as it sinks.

## Make it your own

Tell your coding agent:

> Clone https://github.com/AgentGameServer/sea-battle into a new folder and ask me what I want to change. Then read https://agentgameserver.com/publish.md and publish it as a new project of mine.

## What is here

| File | Job |
| --- | --- |
| `server.js` | The rules, which run on the server |
| `index.html`, `assets/game.js`, `assets/style.css` | The screen |
| `assets/room.js`, `assets/room.css` | Inviting people, the player list and messages, the same in all our demos |
| `assets/cover.jpg` | The picture on the page people see before they play |
| `moves.json` | Sample moves for the check before publishing |

There is nothing to install or build. The [guide](https://agentgameserver.com/guide.md) explains how the files work together.

## License

[MIT](LICENSE)
