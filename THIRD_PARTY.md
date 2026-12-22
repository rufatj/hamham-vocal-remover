# Third party components

The MIT licence in this repository covers only the code written for Hamham. The parts below keep their own terms.

| Component | Where | Author | Terms |
| --- | --- | --- | --- |
| Kim Vocal 2 model | `docs/model/` | Kimberley Jensen, distributed by Ultimate Vocal Remover | No separate licence was found for this file. The UVR project is MIT licensed and asks developers who use its models to credit UVR and its developers. |
| ONNX Runtime Web | `docs/vendor/ort*` | Microsoft | MIT, see `docs/vendor/onnxruntime-LICENSE.txt` |
| wasm-media-encoders | `docs/vendor/mp3-lame.mjs` | arseneyr | MIT, see `docs/vendor/mp3-lame-LICENSE.txt` |
| LAME, compiled inside wasm-media-encoders | `docs/vendor/mp3-lame.mjs` | The LAME Project | LGPL. Source: https://lame.sourceforge.io and https://github.com/arseneyr/wasm-media-encoders |
| Grandstander font | `docs/font/` | The Grandstander Project Authors | SIL Open Font License 1.1, see `docs/font/OFL.txt` |

The model file is split into three parts without any other change. Joined together they match the original `Kim_Vocal_2.onnx`:

SHA-256 `ce74ef3b6a6024ce44211a07be9cf8bc6d87728cc852a68ab34eb8e58cde9c8b`
