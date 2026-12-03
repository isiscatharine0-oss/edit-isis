import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
// A esfera é um shader WebGL: no render headless use ANGLE (ou "swangle" sem GPU).
Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(2);
// Navegador local opcional (ex.: ambientes sem download do Chrome Headless Shell)
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
