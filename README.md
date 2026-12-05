# jongem-sound

게임 효과음과 칩튠 배경음악을 **데이터로** 만드는 작은 라이브러리입니다. 소리는 브라우저의 Web Audio로 그 자리에서 합성합니다. 음원 파일도, 의존성도 없습니다.

> **English.** A small, dependency-free TypeScript library that makes game sound effects and chiptune loops from data. An effect is a few numbers, a tune is a few lines of notes, and both are synthesized in the browser with Web Audio, so there is no audio file to license or load. It ships eleven effect presets with seeded variations, a pattern sequencer, a composer that writes a loop from a mood and a seed, a CLI that prints the data or saves a WAV, a preview page, and an agent skill (`/jongem-sound`) that wires sounds into a game from a plain description. Install with `npm install github:diominor/jongem-sound`.

```ts
import { composeSong, createSound } from 'jongem-sound';

const sound = createSound();

sound.play('coin');                                   // 프리셋 효과음
sound.play({ wave: 'saw', freq: 900, slide: -24, release: 0.2 });   // 직접 만든 효과음

const music = sound.music(composeSong({ mood: 'bright', seed: 2 }));
music.play();                                         // 끊김 없이 반복되는 8마디 루프
```

## 샘플

이 저장소의 코드로 만든 소리입니다. 재생 버튼을 누르면 바로 들립니다. 화면의 물결은 그 소리의 파형입니다.

### 효과음

<table>
<tr>
<td><b>coin</b> · 점수, 아이템 획득<br><video src="https://github.com/user-attachments/assets/a498e0cf-0585-444d-9687-27ecbc4a31b6" controls width="260"></video></td>
<td><b>jump</b> · 점프, 튀어 오름<br><video src="https://github.com/user-attachments/assets/c18cd033-0fa2-4e35-bd21-d8d35a0d46fc" controls width="260"></video></td>
<td><b>bounce</b> · 공이 튐, 가벼운 접촉<br><video src="https://github.com/user-attachments/assets/922575c0-413d-4cd2-81ad-7cd12db62f8e" controls width="260"></video></td>
</tr>
<tr>
<td><b>hit</b> · 맞음, 부딪힘<br><video src="https://github.com/user-attachments/assets/8f348bc0-5632-441b-97f2-1d8fe3c003ba" controls width="260"></video></td>
<td><b>explosion</b> · 폭발, 큰 충돌<br><video src="https://github.com/user-attachments/assets/e6fe9bff-d5cb-4f4a-aa8e-1bc835f4c6cc" controls width="260"></video></td>
<td><b>laser</b> · 발사<br><video src="https://github.com/user-attachments/assets/34fd2299-9655-4402-bdf6-8a4e46016de1" controls width="260"></video></td>
</tr>
<tr>
<td><b>powerup</b> · 강화, 단계 상승<br><video src="https://github.com/user-attachments/assets/7903649d-fb8b-4bfc-9865-9d083ccfd114" controls width="260"></video></td>
<td><b>click</b> · 버튼, 탭<br><video src="https://github.com/user-attachments/assets/a3ebbaf7-b78d-423a-bef3-e112c1c5d7d2" controls width="260"></video></td>
<td><b>tick</b> · 타이머, 작은 눈금<br><video src="https://github.com/user-attachments/assets/ec286688-7982-406c-80c6-bc1ab6c96d6c" controls width="260"></video></td>
</tr>
<tr>
<td><b>win</b> · 성공, 클리어<br><video src="https://github.com/user-attachments/assets/821ffa75-7da1-44a9-8178-4a9fec4c7f15" controls width="260"></video></td>
<td><b>lose</b> · 실패, 게임 오버<br><video src="https://github.com/user-attachments/assets/b4fde888-4d27-4ca8-a5b5-5ccb4000d20a" controls width="260"></video></td>
</tr>
</table>

같은 프리셋에 시드만 바꾼 변주입니다.

<table>
<tr>
<td><b>coin 시드 2</b> · coin의 변주<br><video src="https://github.com/user-attachments/assets/0726ae99-6d37-4593-97a4-1bbc95cd7763" controls width="260"></video></td>
<td><b>coin 시드 5</b> · coin의 변주<br><video src="https://github.com/user-attachments/assets/ce01c59d-8445-4b8d-aa73-afd81b8cad45" controls width="260"></video></td>
<td><b>coin 시드 9</b> · coin의 변주<br><video src="https://github.com/user-attachments/assets/1adca2ef-dbab-474f-bea9-af9780d41824" controls width="260"></video></td>
</tr>
</table>

<details>
<summary>각 효과음의 데이터와 mp3 파일</summary>

| 프리셋 | 쓰임 | 듣기 | 데이터 |
| --- | --- | --- | --- |
| `coin` | 점수, 아이템 획득 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-coin.mp3) | `{"wave": "square", "freq": 988, "jump": {"at": 0.28, "semitones": 5}, "hold": 0.05, "release": 0.3, "volume": 0.35}` |
| `jump` | 점프, 튀어 오름 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-jump.mp3) | `{"wave": "square", "duty": 0.3, "freq": 300, "slide": 12, "release": 0.22, "volume": 0.35}` |
| `bounce` | 공이 튐, 가벼운 접촉 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-bounce.mp3) | `{"wave": "sine", "freq": 320, "slide": -10, "release": 0.14, "volume": 0.5}` |
| `hit` | 맞음, 부딪힘 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-hit.mp3) | `{"wave": "noise", "freq": 3200, "slide": -24, "release": 0.12, "volume": 0.5}` |
| `explosion` | 폭발, 큰 충돌 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-explosion.mp3) | `{"wave": "noise", "freq": 1400, "slide": -36, "release": 0.7, "lowpass": 2600, "volume": 0.6}` |
| `laser` | 발사 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-laser.mp3) | `{"wave": "saw", "freq": 1200, "slide": -30, "release": 0.2, "lowpass": 6000, "volume": 0.3}` |
| `powerup` | 강화, 단계 상승 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-powerup.mp3) | `{"wave": "square", "duty": 0.4, "freq": 440, "slide": 14, "vibrato": {"rate": 18, "depth": 1.5}, "hold": 0.22, "release": 0.25, "volume": 0.3}` |
| `click` | 버튼, 탭 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-click.mp3) | `{"wave": "sine", "freq": 660, "release": 0.06, "volume": 0.4}` |
| `tick` | 타이머, 작은 눈금 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-tick.mp3) | `{"wave": "noise", "freq": 9000, "release": 0.03, "volume": 0.25}` |
| `win` | 성공, 클리어 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-win.mp3) | `{"wave": "square", "duty": 0.4, "freq": 523, "jump": [{"at": 0.2, "semitones": 4}, {"at": 0.4, "semitones": 3}, {"at": 0.6, "semitones": 5}], "hold": 0.36, "release": 0.4, "volume": 0.32}` |
| `lose` | 실패, 게임 오버 | [mp3 받기](https://github.com/diominor/jongem-sound/raw/main/samples/sfx-lose.mp3) | `{"wave": "triangle", "freq": 392, "slide": -14, "vibrato": {"rate": 7, "depth": 0.6}, "hold": 0.2, "release": 0.45, "volume": 0.5}` |

</details>

### 음악

분위기별 8마디 루프입니다. 두 번 이어 붙여서, 반복 지점이 어떻게 들리는지 알 수 있습니다. 모두 `composeSong({ mood, seed: 1 })`의 결과입니다.

<table>
<tr>
<td><b>bright</b> · 경쾌한 아케이드<br><video src="https://github.com/user-attachments/assets/67a2b65c-4d29-47e7-81e4-76160466777f" controls width="260"></video></td>
<td><b>heroic</b> · 모험, 상승<br><video src="https://github.com/user-attachments/assets/586e1963-bd36-4945-9f61-02d582158df3" controls width="260"></video></td>
<td><b>tense</b> · 추격, 시간 압박<br><video src="https://github.com/user-attachments/assets/b4f42f6e-0152-4d02-9899-d14d8d6d8ee6" controls width="260"></video></td>
</tr>
<tr>
<td><b>calm</b> · 퍼즐, 메뉴<br><video src="https://github.com/user-attachments/assets/4b33bef4-3924-4fa8-9adc-df8bfb96117b" controls width="260"></video></td>
<td><b>spooky</b> · 어둡고 불안한 장면<br><video src="https://github.com/user-attachments/assets/8500c2e5-be4a-4a28-ade9-58a4bb9617eb" controls width="260"></video></td>
</tr>
</table>

`bright` 시드 1이 쓴 멜로디 트랙입니다. 한 줄이 한 마디입니다. 나머지 트랙은 `npx jongem-sound music --mood bright --seed 1 --json`으로 볼 수 있습니다.

```
C5 . B4 . C5 . B4 . C5 . D5 . G5 . A5 .
E5 . D6 . A5 . G5 . C6 . . . C6 . D6 .
F5 . E5 . F5 . E5 . F5 . G5 . C6 . D6 .
B5 . C6 . G5 . F5 . G5 . . . G5 - - .
C5 . B4 . C5 . B4 . C5 . D5 . G5 . A5 .
E5 . D6 . A5 . G5 . C6 . . . C6 . D6 .
F5 . E5 . F5 . E5 . F5 . G5 . C6 . D6 .
D6 . B5 . A5 - - . G5 - - - - . . .
```

## 왜 데이터인가

- **파일이 없습니다.** 라이선스 표기, 호스팅, 로딩이 필요 없고 번들이 몇 KB만 늘어납니다.
- **고치기 쉽습니다.** "더 낮게"는 `freq`, "더 짧게"는 `release`입니다. 음악은 `C4 . E4 -` 같은 글자라 한 음만 바꿀 수 있습니다.
- **에이전트가 다룰 수 있습니다.** 말로 설명하면 스킬이 데이터를 골라 게임에 연결합니다.
- **결과가 같습니다.** 난수는 시드가 있는 자체 생성기만 씁니다. 같은 데이터와 시드는 같은 소리입니다.

[JonGem](https://jongem.com) 게임을 위해 만들었지만 Web Audio가 있는 어디서든 씁니다. JonGem 번들 규칙(원격 주소 없음, `eval` 없음, `Math.random` 없음, 저장소 접근 없음)을 지킵니다.

## 설치

```bash
npm install github:diominor/jongem-sound
```

pnpm, yarn, bun도 같습니다. 빌드된 JavaScript와 타입이 저장소에 들어 있어 설치 때 빌드하지 않습니다. 버전을 고정하려면 `github:diominor/jongem-sound#v0.1.0`처럼 태그를 붙입니다. Node 22 이상이 필요합니다(CLI와 테스트용, 브라우저 코드는 무관).

## 효과음

프리셋 11개: `coin`, `jump`, `bounce`, `hit`, `explosion`, `laser`, `powerup`, `click`, `tick`, `win`, `lose`.

```ts
import { sfx } from 'jongem-sound';

sound.play('jump');                       // 이름으로
sound.play(sfx('jump', 3));               // 시드 3의 변주
sound.play({ ...sfx('jump'), freq: 220 }); // 프리셋을 고쳐서
sound.play('coin', { detune: 0.5 });      // 이번 한 번만 반음의 절반 높게
```

효과음 하나는 이런 데이터입니다.

```ts
{ wave: 'square', freq: 988, jump: { at: 0.28, semitones: 5 }, hold: 0.05, release: 0.3, volume: 0.35 }
```

| 필드 | 뜻 |
| --- | --- |
| `wave` | `sine`, `triangle`, `square`, `saw`, `noise` |
| `freq` | 시작 음높이(Hz) |
| `slide` | 소리가 나는 동안 미끄러지는 폭(반음). 음수면 내려감 |
| `jump` | 중간에 음이 튀는 지점과 폭. 여러 개 가능 |
| `attack` `hold` `release` | 커지는 시간, 유지 시간, 사라지는 시간(초) |
| `volume` | 0~1 |
| `duty` | 사각파의 폭. 0.5에서 멀수록 가늘어짐 |
| `vibrato` | 떨림의 빠르기와 폭 |
| `lowpass` | 이 주파수 위를 깎아 부드럽게 |
| `noise` | 음에 섞는 잡음의 양 |

필수는 `wave`, `freq`, `release`뿐입니다. 필드별 권장 범위와 "말 → 숫자" 표는 [skills/jongem-sound/reference/data.md](skills/jongem-sound/reference/data.md)에 있습니다.

## 음악

분위기와 시드로 루프를 만듭니다.

```ts
const song = composeSong({ mood: 'tense', seed: 4, bars: 8 });
```

| 분위기 | 템포 | 쓰임 |
| --- | --- | --- |
| `bright` | 132 | 경쾌한 아케이드 |
| `heroic` | 118 | 모험, 상승 |
| `tense` | 150 | 추격, 시간 압박 |
| `calm` | 84 | 퍼즐, 메뉴 |
| `spooky` | 96 | 어둡고 불안한 장면 |

결과는 손으로 쓴 것과 똑같은 데이터라서 그대로 고칠 수 있습니다. 직접 쓸 수도 있습니다.

```ts
const song = {
  bpm: 132,
  tracks: [
    { voice: 'lead',  pattern: 'E5 . G5 . C6 - - . | D5 . F5 . B5 - - .' },
    { voice: 'bass',  pattern: 'C3 . . C3 . . G3 . | G2 . . G2 . . D3 .' },
    { voice: 'drums', pattern: 'k . h . s . h . | k . h k s . h .' },
  ],
};
```

- 칸 하나가 16분음표입니다. 음 이름(`C4`, `F#3`, `Bb2`), `-`는 이어서, `.`는 쉼, `|`는 마디 표시(무시됨).
- 드럼은 `k` 킥, `s` 스네어, `h` 닫힌 하이햇, `o` 열린 하이햇.
- 악기는 `lead`, `pluck`, `pad`, `bass`, `drums`, 또는 직접 정의한 음색.
- 곡 길이는 가장 긴 트랙이고 짧은 트랙은 반복됩니다. 끝을 넘어가는 여운은 처음으로 이어져 반복 지점에서 끊기지 않습니다.
- `songProblems(song)`이 잘못된 칸을 트랙과 위치로 알려 줍니다.

## 들어 보기

```bash
git clone https://github.com/diominor/jongem-sound && cd jongem-sound
npm install
npm run preview
```

모든 프리셋과 변주, 분위기별 루프를 눌러서 듣고, 화면에 나온 데이터를 복사해 씁니다.

터미널에서는 CLI를 씁니다.

```bash
npx jongem-sound list
npx jongem-sound sfx coin --seed 3 --json          # 붙여 넣을 데이터
npx jongem-sound music --mood calm --out calm.wav  # 들어 볼 WAV
npx jongem-sound render my-song.json               # 직접 쓴 데이터의 길이와 음량
```

## 게임에 붙일 때

- 브라우저는 사용자가 화면을 누르기 전까지 소리를 막습니다. `createSound()`가 첫 터치나 키 입력에서 스스로 풉니다.
- 탭이 가려지면 음악이 멈추고, 돌아오면 다시 시작합니다.
- `sound.muted = true`로 전체를 끕니다. 음악이 있으면 음소거 버튼을 두세요.
- Web Audio가 없는 환경에서는 모든 호출이 아무 일도 하지 않습니다. 가드를 쓸 필요가 없습니다.
- 반복되는 효과음은 `detune`으로 음높이를 조금씩(±0.8반음 이내) 바꾸면 덜 기계적입니다. JonGem 게임에서는 그 값에 점수용 난수를 쓰지 마세요.

## 에이전트 스킬

Claude Code에서는 [jongem-skills](https://github.com/diominor/jongem-skills) 마켓플레이스로 설치합니다.

```
/plugin marketplace add diominor/jongem-skills
/plugin install jongem-sound@jongem-skills
```

그다음 `/jongem-sound 탭할 때 딸깍, 점수 날 때 코인 소리, 밝은 배경음악`처럼 말하면 됩니다. 다른 에이전트(Cursor, Codex 등)는 이 저장소의 `skills/jongem-sound/` 폴더를 자기 스킬 폴더에 복사해 씁니다.

에이전트는 소리를 듣지 못합니다. 스킬은 길이와 음량만 확인하고, 듣는 일은 사람에게 넘기도록 되어 있습니다.

## 한계

- 모노입니다. 스테레오와 공간감은 없습니다.
- 트랙 하나는 한 번에 한 음입니다. 화음은 아르페지오나 트랙 추가로 냅니다.
- 음색은 기본 파형 다섯 가지와 저역 필터 하나입니다. 리버브, 딜레이, 샘플 재생은 없습니다.
- 루프는 재생 전에 통째로 렌더링합니다. 짧은 루프용이고, 몇 분짜리 곡에는 맞지 않습니다.
- 작곡기는 규칙 기반입니다. 분위기별 코드 진행과 리듬 틀 위에서 시드로 멜로디를 고릅니다.

## 개발

```bash
npm run typecheck
npm test
npm run build      # dist/를 다시 만듭니다. 소스를 고쳤으면 dist/도 함께 커밋합니다.
```

## 참고한 프로젝트

코드를 가져오지는 않았고, 생각을 빌렸습니다.

- [sfxr](https://www.drpetter.se/project_sfxr.html)와 [jsfxr](https://github.com/chr15m/jsfxr), [bfxr2](https://github.com/increpare/bfxr2): 효과음을 매개변수 몇 개와 프리셋, 무작위 변주로 다루는 방식
- [ZzFX](https://github.com/KilledByAPixel/ZzFX): 소리를 코드 안의 작은 데이터로 두는 방식
- [ZzFXM](https://github.com/keithclark/ZzFXM), [TinyMusic](https://github.com/kevincennis/TinyMusic), [BeepBox](https://github.com/johnnesky/beepbox): 패턴 데이터로 쓰는 음악과 읽을 수 있는 음표 표기

## 라이선스

[MIT](./LICENSE)
