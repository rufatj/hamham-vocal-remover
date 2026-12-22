# Hamham: free AI vocal remover that runs in your browser

![Hamham vocal remover: a blue cartoon monster that splits a song into vocals and music](docs/preview.png)

**Separate vocals from music in any song or video for free.** Drop a file into the monster's mouth and get two tracks back: the vocals (acapella) and the music (instrumental or karaoke). Everything runs on your own device. There is no sign up and your audio is never uploaded.

### [Open Hamham in your browser](https://rufatj.github.io/hamham-vocal-remover/)

The first run downloads the model (about 75 MB). After that it stays in your browser and works offline.

## What you get

* Vocals and music as separate tracks you can play and compare and download
* MP3 at 320 kbps or 24 bit WAV
* Tracks that line up with the original and drop straight into a video edit
* Input as MP3 WAV M4A OGG FLAC or MP4 up to 30 minutes per file
* Several files at once
* Fast mode and a slower Precise mode for loud music
* English and Azerbaijani interface

## Run it on your own computer

**Windows**

1. Press **Code** then **Download ZIP** and extract it.
2. Double click `START.bat`. If Windows shows a warning choose **More info** then **Run anyway**.
3. Hamham opens in your browser. Close the black window when you are done.

You do not need Python or Node or any other program.

**macOS and Linux**

```
python3 -m http.server 8765 --directory docs
```

Then open `http://localhost:8765`.

## How long does it take?

It depends on your computer. Hamham uses the graphics card through WebGPU when it can and falls back to the processor when it cannot. The result card shows which one was used and how long it took. Use an up to date Chrome or Edge for the best speed.

## How it works

The app turns the audio into a spectrogram and runs the Kim Vocal 2 model on it with ONNX Runtime Web. Then it turns the result back into sound. The music track is the original minus the vocals. The site is made of static files. You can host the `docs` folder anywhere that supports HTTPS.

| File | Purpose |
| --- | --- |
| `docs/ayiran.js` | Separation engine (STFT and model and inverse STFT) |
| `docs/app.js` | Interface and player and downloads |
| `docs/mp3.js` | MP3 export |
| `docs/dil.js` | English and Azerbaijani text |
| `docs/sw.js` | Offline cache |
| `server.ps1` | Small local server used by `START.bat` |

## Credits

* Separation model: **Kim Vocal 2** by Kimberley Jensen and distributed by [Ultimate Vocal Remover](https://github.com/Anjok07/ultimatevocalremovergui) (Anjok07 and aufr33)
* MDX-Net architecture: [KUIELab](https://github.com/kuielab/mdx-net) and Woosung Choi
* [ONNX Runtime Web](https://github.com/microsoft/onnxruntime)
* [wasm-media-encoders](https://github.com/arseneyr/wasm-media-encoders) with LAME
* Grandstander font

I did not train the model. If you hold rights to it and want it removed from this repository please open an issue.

## Licence

The code of Hamham is under the [MIT licence](LICENSE). The model and libraries and font keep their own terms. They are listed in [THIRD_PARTY.md](THIRD_PARTY.md).

Only process audio you have the right to use. Separating a song does not give you rights to it.

## Azərbaycanca

Hamham mahnıdan və ya videodan vokalı ayıran pulsuz saytdır. Faylı canavarın ağzına at və vokalla musiqini ayrıca MP3 və ya WAV kimi yüklə. Səs cihazından çıxmır. Kompüterdə işlətmək üçün ZIP faylını yüklə və `START.bat` faylına iki dəfə kliklə.
