// Generated from @mui/material 5.18 Skeleton, CircularProgress and LinearProgress: the exact
// template text, so the serialized styles (and generated class names) are the same as MUI's.
function templateStrings(strings: string[]): TemplateStringsArray {
    return Object.assign(strings.slice(), { raw: strings.slice() }) as unknown as TemplateStringsArray;
}
export const SKELETON__T = templateStrings(["\n  0% {\n    opacity: 1;\n  }\n\n  50% {\n    opacity: 0.4;\n  }\n\n  100% {\n    opacity: 1;\n  }\n"]);
export const SKELETON__T2 = templateStrings(["\n  0% {\n    transform: translateX(-100%);\n  }\n\n  50% {\n    /* +0.5s of delay between each loop */\n    transform: translateX(100%);\n  }\n\n  100% {\n    transform: translateX(100%);\n  }\n"]);
export const SKELETON__T3 = templateStrings(["\n      animation: "," 2s ease-in-out 0.5s infinite;\n    "]);
export const SKELETON__T4 = templateStrings(["\n      position: relative;\n      overflow: hidden;\n\n      /* Fix bug in Safari https://bugs.webkit.org/show_bug.cgi?id=68196 */\n      -webkit-mask-image: -webkit-radial-gradient(white, black);\n\n      &::after {\n        animation: "," 2s linear 0.5s infinite;\n        background: linear-gradient(\n          90deg,\n          transparent,\n          ",",\n          transparent\n        );\n        content: '';\n        position: absolute;\n        transform: translateX(-100%); /* Avoid flash during server-side hydration */\n        bottom: 0;\n        left: 0;\n        right: 0;\n        top: 0;\n      }\n    "]);
export const CIRCULARPROGRESS__T = templateStrings(["\n  0% {\n    transform: rotate(0deg);\n  }\n\n  100% {\n    transform: rotate(360deg);\n  }\n"]);
export const CIRCULARPROGRESS__T2 = templateStrings(["\n  0% {\n    stroke-dasharray: 1px, 200px;\n    stroke-dashoffset: 0;\n  }\n\n  50% {\n    stroke-dasharray: 100px, 200px;\n    stroke-dashoffset: -15px;\n  }\n\n  100% {\n    stroke-dasharray: 100px, 200px;\n    stroke-dashoffset: -125px;\n  }\n"]);
export const CIRCULARPROGRESS__T3 = templateStrings(["\n      animation: "," 1.4s linear infinite;\n    "]);
export const CIRCULARPROGRESS__T4 = templateStrings(["\n      animation: "," 1.4s ease-in-out infinite;\n    "]);
export const LINEARPROGRESS__T = templateStrings(["\n  0% {\n    left: -35%;\n    right: 100%;\n  }\n\n  60% {\n    left: 100%;\n    right: -90%;\n  }\n\n  100% {\n    left: 100%;\n    right: -90%;\n  }\n"]);
export const LINEARPROGRESS__T2 = templateStrings(["\n  0% {\n    left: -200%;\n    right: 100%;\n  }\n\n  60% {\n    left: 107%;\n    right: -8%;\n  }\n\n  100% {\n    left: 107%;\n    right: -8%;\n  }\n"]);
export const LINEARPROGRESS__T3 = templateStrings(["\n  0% {\n    opacity: 1;\n    background-position: 0 -23px;\n  }\n\n  60% {\n    opacity: 0;\n    background-position: 0 -23px;\n  }\n\n  100% {\n    opacity: 1;\n    background-position: -200px -23px;\n  }\n"]);
export const LINEARPROGRESS__T4 = templateStrings(["\n    animation: "," 3s infinite linear;\n  "]);
export const LINEARPROGRESS__T5 = templateStrings(["\n      width: auto;\n      animation: "," 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;\n    "]);
export const LINEARPROGRESS__T6 = templateStrings(["\n      width: auto;\n      animation: "," 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite;\n    "]);
