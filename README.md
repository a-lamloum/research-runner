# Research Runner

*Eight stages. One manuscript. Please remember the attachment.*

[![Play on GitHub Pages](https://img.shields.io/badge/PLAY-GitHub%20Pages-ffca72?style=for-the-badge&logo=github&labelColor=24223b)](https://a-lamloum.github.io/research-runner/)
![Genre: Pixel runner](https://img.shields.io/badge/GENRE-Pixel%20runner-81eeef?style=for-the-badge&labelColor=24223b)
[![Research stages: 8](https://img.shields.io/badge/RESEARCH%20STAGES-8-b9a1df?style=for-the-badge&labelColor=24223b)](PROJECT.md)

[![The avatar stands and waves “Hey!”, runs across the track, jumps one stack of papers, and exits right before returning from the left. Click to play Research Runner.](docs/assets/gameplay.gif)](https://a-lamloum.github.io/research-runner/)

You’ve got a working title. Now you just need a supervisor who answers emails. Research Runner turns the long road to submitting a paper into a moonlit pixel arcade game. Leap over paywalls, duck out-of-office replies, and keep your footing when the data goes missing.

Make it through all eight stages and that manuscript is officially submitted. Enjoy the moment: your next paper is already moving faster.

**[▶ Play Research Runner](https://a-lamloum.github.io/research-runner/)** — name your paper and see how many you can submit in one run.

**Controls:** Press **Space** or **↑** to jump, hold **↓** to duck, and press **Esc** to pause. On a touchscreen, tap to jump or swipe down to duck.

<details>
<summary>Behind the scenes</summary>

The [stage plan](PROJECT.md) pairs each research milestone with its own setbacks. To play locally, run `python3 -m http.server 8154 --bind 127.0.0.1 --directory docs` and open [the game](http://127.0.0.1:8154/). Run the simulation tests with `node tests/engine.mjs`.

</details>
