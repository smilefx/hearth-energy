/*! Hearth Energy panel v0.1.0 - MIT. Figtree font (OFL), Lucide icons (ISC). */
(() => {
"use strict";
const HEARTH_FONT_B64 = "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";
const HEARTH_ICONS = {"lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />","lightbulb-off":"<path d=\"M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5\" /> <path d=\"m2 2 20 20\" /> <path d=\"M6.3 6.3a4.67 4.67 0 0 0 1.2 5.2c.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />","thermometer":"<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\" />","droplets":"<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\" /> <path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\" />","flame":"<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" />","snowflake":"<line x1=\"2\" x2=\"22\" y1=\"12\" y2=\"12\" /> <line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\" /> <path d=\"m20 16-4-4 4-4\" /> <path d=\"m4 8 4 4-4 4\" /> <path d=\"m16 4-4 4-4-4\" /> <path d=\"m8 20 4-4 4 4\" />","power":"<path d=\"M12 2v10\" /> <path d=\"M18.4 6.6a9 9 0 1 1-12.77.04\" />","plus":"<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />","minus":"<path d=\"M5 12h14\" />","arrow-up-right":"<path d=\"M7 7h10v10\" /> <path d=\"M7 17 17 7\" />","sofa":"<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\" /> <path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\" /> <path d=\"M4 18v2\" /> <path d=\"M20 18v2\" /> <path d=\"M12 4v9\" />","bed-double":"<path d=\"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8\" /> <path d=\"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\" /> <path d=\"M12 4v6\" /> <path d=\"M2 18h20\" />","bath":"<path d=\"M10 4 8 6\" /> <path d=\"M17 19v2\" /> <path d=\"M2 12h20\" /> <path d=\"M7 19v2\" /> <path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\" />","cooking-pot":"<path d=\"M2 12h20\" /> <path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\" /> <path d=\"m4 8 16-4\" /> <path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\" />","monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\" /> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\" />","armchair":"<path d=\"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3\" /> <path d=\"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\" /> <path d=\"M5 18v2\" /> <path d=\"M19 18v2\" />","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","layout-dashboard":"<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />","lock-open":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 9.9-1\" />","camera":"<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />","speaker":"<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" /> <path d=\"M12 6h.01\" /> <circle cx=\"12\" cy=\"14\" r=\"4\" /> <path d=\"M12 14h.01\" />","tv":"<rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\" /> <polyline points=\"17 2 12 7 7 2\" />","play":"<polygon points=\"6 3 20 12 6 21 6 3\" />","pause":"<rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\" /> <rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\" />","skip-back":"<polygon points=\"19 20 9 12 19 4 19 20\" /> <line x1=\"5\" x2=\"5\" y1=\"19\" y2=\"5\" />","skip-forward":"<polygon points=\"5 4 15 12 5 20 5 4\" /> <line x1=\"19\" x2=\"19\" y1=\"5\" y2=\"19\" />","volume-2":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <path d=\"M16 9a5 5 0 0 1 0 6\" /> <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" />","volume-1":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <path d=\"M16 9a5 5 0 0 1 0 6\" />","volume-x":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\" /> <line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\" />","wind":"<path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\" /> <path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\" /> <path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\" />","fan":"<path d=\"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z\" /> <path d=\"M12 12v.01\" />","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />","moon":"<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\" />","cloud":"<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\" />","cloud-sun":"<path d=\"M12 2v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"M20 12h2\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> <path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\" /> <path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z\" />","cloud-rain":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M16 14v6\" /> <path d=\"M8 14v6\" /> <path d=\"M12 16v6\" />","cloud-snow":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M8 15h.01\" /> <path d=\"M8 19h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M12 21h.01\" /> <path d=\"M16 15h.01\" /> <path d=\"M16 19h.01\" />","cloud-lightning":"<path d=\"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973\" /> <path d=\"m13 12-3 5h4l-3 5\" />","cloud-fog":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M16 17H7\" /> <path d=\"M17 21H9\" />","zap":"<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\" />","door-open":"<path d=\"M13 4h3a2 2 0 0 1 2 2v14\" /> <path d=\"M2 20h3\" /> <path d=\"M13 20h9\" /> <path d=\"M10 12v.01\" /> <path d=\"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z\" />","door-closed":"<path d=\"M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14\" /> <path d=\"M2 20h20\" /> <path d=\"M14 12v.01\" />","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","x":"<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />","trash-2":"<path d=\"M3 6h18\" /> <path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\" /> <path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\" /> <line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\" /> <line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\" />","save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />","code":"<polyline points=\"16 18 22 12 16 6\" /> <polyline points=\"8 6 2 12 8 18\" />","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path d=\"M3 3v5h5\" />","move":"<path d=\"M12 2v20\" /> <path d=\"m15 19-3 3-3-3\" /> <path d=\"m19 9 3 3-3 3\" /> <path d=\"M2 12h20\" /> <path d=\"m5 9-3 3 3 3\" /> <path d=\"m9 5 3-3 3 3\" />","footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\" /> <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\" /> <path d=\"M16 17h4\" /> <path d=\"M4 13h4\" />","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />","search":"<circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />","leaf":"<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\" /> <path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\" />","bot":"<path d=\"M12 8V4H8\" /> <rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\" /> <path d=\"M2 14h2\" /> <path d=\"M20 14h2\" /> <path d=\"M15 13v2\" /> <path d=\"M9 13v2\" />","blinds":"<path d=\"M3 3h18\" /> <path d=\"M20 7H8\" /> <path d=\"M20 11H8\" /> <path d=\"M10 19h10\" /> <path d=\"M8 15h12\" /> <path d=\"M4 3v14\" /> <circle cx=\"4\" cy=\"19\" r=\"2\" />","plug":"<path d=\"M12 22v-5\" /> <path d=\"M9 8V2\" /> <path d=\"M15 8V2\" /> <path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\" />","music":"<path d=\"M9 18V5l12-2v13\" /> <circle cx=\"6\" cy=\"18\" r=\"3\" /> <circle cx=\"18\" cy=\"16\" r=\"3\" />","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" />","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />","sliders-horizontal":"<line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\" /> <line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\" /> <line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\" /> <line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\" /> <line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\" /> <line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\" /> <line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\" /> <line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\" /> <line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\" />","square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" />","pentagon":"<path d=\"M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z\" />","chevron-down":"<path d=\"m6 9 6 6 6-6\" />","chevron-right":"<path d=\"m9 18 6-6-6-6\" />","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","scan-line":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M7 12h10\" />","sparkles":"<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />","toilet":"<path d=\"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18\" /> <path d=\"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8\" />","refrigerator":"<path d=\"M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6Z\" /> <path d=\"M5 10h14\" /> <path d=\"M15 7v6\" />","washing-machine":"<path d=\"M3 6h3\" /> <path d=\"M17 6h.01\" /> <rect width=\"18\" height=\"20\" x=\"3\" y=\"2\" rx=\"2\" /> <circle cx=\"12\" cy=\"13\" r=\"5\" /> <path d=\"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5\" />","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />","waves":"<path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> <path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> <path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" />","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z\" />","utensils":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\" />","gamepad-2":"<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\" /> <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\" /> <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\" /> <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\" /> <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z\" />","heater":"<path d=\"M11 8c2-3-2-3 0-6\" /> <path d=\"M15.5 8c2-3-2-3 0-6\" /> <path d=\"M6 10h.01\" /> <path d=\"M6 14h.01\" /> <path d=\"M10 16v-4\" /> <path d=\"M14 16v-4\" /> <path d=\"M18 16v-4\" /> <path d=\"M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3\" /> <path d=\"M5 20v2\" /> <path d=\"M19 20v2\" />","circle-gauge":"<path d=\"M15.6 2.7a10 10 0 1 0 5.7 5.7\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M13.4 10.6 19 5\" />","sun-medium":"<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 3v1\" /> <path d=\"M12 20v1\" /> <path d=\"M3 12h1\" /> <path d=\"M20 12h1\" /> <path d=\"m18.364 5.636-.707.707\" /> <path d=\"m6.343 17.657-.707.707\" /> <path d=\"m5.636 5.636.707.707\" /> <path d=\"m17.657 17.657.707.707\" />","tablet":"<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\" /> <line x1=\"12\" x2=\"12.01\" y1=\"18\" y2=\"18\" />","radio":"<path d=\"M4.9 19.1C1 15.2 1 8.8 4.9 4.9\" /> <path d=\"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5\" /> <path d=\"M19.1 4.9C23 8.8 23 15.1 19.1 19\" />","lamp":"<path d=\"M8 2h8l4 10H4L8 2Z\" /> <path d=\"M12 12v6\" /> <path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\" />","lamp-ceiling":"<path d=\"M12 2v5\" /> <path d=\"M6 7h12l4 9H2l4-9Z\" /> <path d=\"M9.17 16a3 3 0 1 0 5.66 0\" />","lamp-desk":"<path d=\"m14 5-3 3 2 7 8-8-7-2Z\" /> <path d=\"m14 5-3 3-3-3 3-3 3 3Z\" /> <path d=\"M9.5 6.5 4 12l3 6\" /> <path d=\"M3 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H3Z\" />","git-commit-horizontal":"<circle cx=\"12\" cy=\"12\" r=\"3\" /> <line x1=\"3\" x2=\"9\" y1=\"12\" y2=\"12\" /> <line x1=\"15\" x2=\"21\" y1=\"12\" y2=\"12\" />","grip":"<circle cx=\"12\" cy=\"5\" r=\"1\" /> <circle cx=\"19\" cy=\"5\" r=\"1\" /> <circle cx=\"5\" cy=\"5\" r=\"1\" /> <circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"19\" cy=\"12\" r=\"1\" /> <circle cx=\"5\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"19\" r=\"1\" /> <circle cx=\"19\" cy=\"19\" r=\"1\" /> <circle cx=\"5\" cy=\"19\" r=\"1\" />","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />","rectangle-horizontal":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" />","hand":"<path d=\"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2\" /> <path d=\"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2\" /> <path d=\"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8\" /> <path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\" />","droplet":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />","cctv":"<path d=\"M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97\" /> <path d=\"M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z\" /> <path d=\"M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15\" /> <path d=\"M2 21v-4\" /> <path d=\"M7 9h.01\" />","wifi":"<path d=\"M12 20h.01\" /> <path d=\"M2 8.82a15 15 0 0 1 20 0\" /> <path d=\"M5 12.859a10 10 0 0 1 14 0\" /> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\" />"};
const STRINGS = {
en: {
title: "Hearth Energy",
all: "All meters",
add_meter: "Add meter",
new_meter: "New meter",
overview: "Overview",
readings: "Readings",
settings: "Settings",
read_now: "Add reading",
reading_due: "Reading due",
no_meters: "No meters yet",
loading: "Loading...",
not_loaded: "Hearth Energy is not loaded",
kind_electricity: "Electricity", kind_gas: "Gas", kind_water: "Water", kind_heat: "Heat", kind_oil: "Oil", kind_other: "Other",
balance: "Balance at billing",
credit: "Credit",
due: "Back payment",
cost_forecast: "Cost forecast",
paid: "Paid",
paid_so_far: "Paid so far",
payments_total: "Payments",
consumption_so_far: "So far",
consumption_forecast: "Forecast",
per_day: "per day",
vs_last: "vs last year",
payment: "Monthly payment",
suggested: "Suggested",
day_of: "Day {a} of {b}",
total_balance: "All meters",
cost_so_far: "Cost so far",
last_reading: "Last reading",
days_ago: "{n} days ago",
today: "Today",
yesterday: "Yesterday",
coverage: "Coverage",
ch_cumulative: "Billing period",
ch_cumulative_sub: "Cumulative consumption",
ch_cost: "Cost vs payments",
ch_months: "Per month",
ch_daily: "Last 2 months",
ch_split: "Where it goes",
ch_periods: "Billing periods",
ch_forecast: "Next 12 months",
actual: "Measured",
estimated: "Estimated",
forecast: "Forecast",
cost: "Cost",
consumption: "Consumption",
unmetered: "Unmetered",
period: "Period",
avg_day: "Per day",
current: "Current",
no_data: "Not enough readings yet",
need_two: "Two readings are needed for a forecast",
date: "Date",
time: "Time",
value: "Value",
note: "Note",
since_prev: "Since previous",
swap: "Meter swapped",
old_value: "Old meter final value",
new_value: "New meter start value",
save: "Save",
cancel: "Cancel",
delete: "Delete",
edit: "Edit",
bulk: "Several at once",
bulk_placeholder: "01.01.2024  1234,5\n01.02.2024  1310",
bulk_import: "Import {n}",
bulk_lines: "{n} readings found",
bulk_errors: "{n} lines not understood",
lower_than_prev: "Lower than the previous reading",
reading_saved: "Reading saved",
reading_deleted: "Reading deleted",
imported: "{n} readings imported",
delete_reading_q: "Delete this reading?",
s_meter: "Meter",
name: "Name",
kind: "Type",
unit: "Unit",
number: "Meter number",
provider: "Provider",
calorific: "Calorific value",
z_number: "Z-number",
s_billing: "Billing",
period_start: "Period starts",
period_length: "Months",
months_n: "{n} months",
payments_n: "Payments per period",
payment_day: "Payment day",
s_tariffs: "Tariffs",
valid_from: "Valid from",
unit_price: "Energy price",
base_price: "Base price",
per_year: "per year",
per_month: "per month",
monthly_payment: "Monthly payment",
add_tariff: "Add tariff",
s_sources: "Sub meters",
entities: "Devices",
areas: "Areas",
add: "Add",
from_areas: "Via areas",
s_distribution: "Daily split",
w_profile: "Season",
w_even: "Even",
w_degree_days: "Degree days",
temperature: "Outdoor temperature",
base_share: "Hot water share",
s_more: "More",
reminder: "Reading reminder",
every_n_days: "every {n} days",
off: "Off",
statistics: "Energy dashboard",
statistics_sub: "Readings as long-term statistic",
delete_meter: "Delete meter",
delete_meter_q: "Delete {name} with all readings?",
discard: "Discard",
saved: "Saved",
deleted: "Deleted",
search: "Search",
nothing_found: "Nothing found",
choose: "Choose",
none: "None",
error: "Error",
warn_sources: "Sub meters exceed the meter between two readings",
warn_decreased: "A reading is lower than the one before",
admin_only: "Only admins can change meters",
months_short: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
weekdays_short: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
},
de: {
title: "Hearth Energy",
all: "Alle Zähler",
add_meter: "Zähler anlegen",
new_meter: "Neuer Zähler",
overview: "Übersicht",
readings: "Ablesungen",
settings: "Einstellungen",
read_now: "Ablesen",
reading_due: "Ablesung fällig",
no_meters: "Noch keine Zähler",
loading: "Lädt...",
not_loaded: "Hearth Energy ist nicht geladen",
kind_electricity: "Strom", kind_gas: "Gas", kind_water: "Wasser", kind_heat: "Wärme", kind_oil: "Öl", kind_other: "Sonstige",
balance: "Bei Abrechnung",
credit: "Guthaben",
due: "Nachzahlung",
cost_forecast: "Kosten Prognose",
paid: "Gezahlt",
paid_so_far: "Bisher gezahlt",
payments_total: "Abschläge",
consumption_so_far: "Bisher",
consumption_forecast: "Prognose",
per_day: "pro Tag",
vs_last: "zum Vorjahr",
payment: "Abschlag",
suggested: "Empfohlen",
day_of: "Tag {a} von {b}",
total_balance: "Alle Zähler",
cost_so_far: "Kosten bisher",
last_reading: "Letzte Ablesung",
days_ago: "vor {n} Tagen",
today: "Heute",
yesterday: "Gestern",
coverage: "Abgedeckt",
ch_cumulative: "Abrechnungszeitraum",
ch_cumulative_sub: "Verbrauch kumuliert",
ch_cost: "Kosten und Abschläge",
ch_months: "Pro Monat",
ch_daily: "Letzte 2 Monate",
ch_split: "Aufteilung",
ch_periods: "Abrechnungszeiträume",
ch_forecast: "Nächste 12 Monate",
actual: "Gemessen",
estimated: "Geschätzt",
forecast: "Prognose",
cost: "Kosten",
consumption: "Verbrauch",
unmetered: "Nicht erfasst",
period: "Zeitraum",
avg_day: "Pro Tag",
current: "Aktuell",
no_data: "Noch zu wenige Ablesungen",
need_two: "Für eine Prognose braucht es zwei Ablesungen",
date: "Datum",
time: "Uhrzeit",
value: "Zählerstand",
note: "Notiz",
since_prev: "Seit vorher",
swap: "Zählerwechsel",
old_value: "Endstand alter Zähler",
new_value: "Anfangsstand neuer Zähler",
save: "Speichern",
cancel: "Abbrechen",
delete: "Löschen",
edit: "Bearbeiten",
bulk: "Mehrere eintragen",
bulk_placeholder: "01.01.2024  1234,5\n01.02.2024  1310",
bulk_import: "{n} übernehmen",
bulk_lines: "{n} Ablesungen erkannt",
bulk_errors: "{n} Zeilen nicht erkannt",
lower_than_prev: "Niedriger als die vorige Ablesung",
reading_saved: "Ablesung gespeichert",
reading_deleted: "Ablesung gelöscht",
imported: "{n} Ablesungen übernommen",
delete_reading_q: "Diese Ablesung löschen?",
s_meter: "Zähler",
name: "Name",
kind: "Art",
unit: "Einheit",
number: "Zählernummer",
provider: "Anbieter",
calorific: "Brennwert",
z_number: "Zustandszahl",
s_billing: "Abrechnung",
period_start: "Zeitraum beginnt",
period_length: "Monate",
months_n: "{n} Monate",
payments_n: "Abschläge pro Zeitraum",
payment_day: "Abbuchung am",
s_tariffs: "Tarife",
valid_from: "Gültig ab",
unit_price: "Arbeitspreis",
base_price: "Grundpreis",
per_year: "pro Jahr",
per_month: "pro Monat",
monthly_payment: "Abschlag",
add_tariff: "Tarif hinzufügen",
s_sources: "Zwischenzähler",
entities: "Geräte",
areas: "Bereiche",
add: "Hinzufügen",
from_areas: "Über Bereiche",
s_distribution: "Aufteilung auf Tage",
w_profile: "Jahreszeit",
w_even: "Gleichmäßig",
w_degree_days: "Gradtage",
temperature: "Außentemperatur",
base_share: "Anteil Warmwasser",
s_more: "Weiteres",
reminder: "Erinnerung",
every_n_days: "alle {n} Tage",
off: "Aus",
statistics: "Energie-Dashboard",
statistics_sub: "Ablesungen als Langzeitstatistik",
delete_meter: "Zähler löschen",
delete_meter_q: "{name} mit allen Ablesungen löschen?",
discard: "Verwerfen",
saved: "Gespeichert",
deleted: "Gelöscht",
search: "Suchen",
nothing_found: "Nichts gefunden",
choose: "Auswählen",
none: "Keine",
error: "Fehler",
warn_sources: "Zwischenzähler übersteigen den Zähler zwischen zwei Ablesungen",
warn_decreased: "Eine Ablesung ist niedriger als die vorherige",
admin_only: "Nur Administratoren können Zähler ändern",
months_short: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
weekdays_short: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
},
};
const ico = (name, size = 18, cls = "") =>
`<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HEARTH_ICONS[name] || HEARTH_ICONS.square}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const KINDS = ["electricity", "gas", "water", "heat", "oil", "other"];
const KIND_ICON = { electricity: "zap", gas: "flame", water: "droplet", heat: "heater", oil: "droplets", other: "circle-gauge" };
const KIND_UNITS = { electricity: ["kWh"], gas: ["m³", "kWh"], water: ["m³", "L"], heat: ["kWh", "MWh"], oil: ["L"], other: ["kWh", "m³", "L"] };
const pad = (n) => String(n).padStart(2, "0");
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const isoMinute = (d) => `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parseIso = (s) => {
if (!s) return null;
const [d, t] = String(s).split("T");
const [y, m, day] = d.split("-").map(Number);
const [hh, mm] = (t || "12:00").split(":").map(Number);
return new Date(y, m - 1, day, hh || 0, mm || 0);
};
const daysBetween = (a, b) => Math.round((parseIso(isoDate(b)) - parseIso(isoDate(a))) / 86400000);
function parseNum(text) {
if (text == null) return NaN;
let s = String(text).trim().replace(/\s|'/g, "");
if (!s) return NaN;
const lastComma = s.lastIndexOf(","), lastDot = s.lastIndexOf(".");
if (lastComma >= 0 && lastDot >= 0) {
const dec = lastComma > lastDot ? "," : ".";
s = s.split(dec === "," ? "." : ",").join("");
s = s.replace(dec, ".");
} else if (lastComma >= 0) {
s = (s.match(/,/g).length > 1 ? s.split(",").join("") : s.replace(",", "."));
} else if ((s.match(/\./g) || []).length > 1) {
s = s.split(".").join("");
}
const n = Number(s);
return Number.isFinite(n) ? n : NaN;
}
class Fmt {
constructor(lang, currency) {
this.lang = lang || "en";
this.currency = currency || "EUR";
this._n = {};
}
num(v, digits = 0, opts = {}) {
if (v == null || Number.isNaN(v)) return "-";
const key = digits + JSON.stringify(opts);
this._n[key] ||= new Intl.NumberFormat(this.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits, ...opts });
return this._n[key].format(v);
}
auto(v) {
if (v == null) return "-";
const a = Math.abs(v);
return this.num(v, a >= 100 ? 0 : a >= 10 ? 1 : 2);
}
money(v, digits = 0) {
if (v == null || Number.isNaN(v)) return "-";
return new Intl.NumberFormat(this.lang, { style: "currency", currency: this.currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
}
signedMoney(v) {
if (v == null) return "-";
return (v > 0 ? "+" : v < 0 ? "-" : "") + this.money(Math.abs(v));
}
pct(v, signed = true) {
if (v == null) return "-";
const s = new Intl.NumberFormat(this.lang, { style: "percent", maximumFractionDigits: 0, signDisplay: signed ? "exceptZero" : "auto" }).format(v);
return s;
}
date(iso, opts = { day: "2-digit", month: "2-digit", year: "numeric" }) {
const d = parseIso(iso);
return d ? new Intl.DateTimeFormat(this.lang, opts).format(d) : "-";
}
time(iso) {
const d = parseIso(iso);
return d ? new Intl.DateTimeFormat(this.lang, { hour: "2-digit", minute: "2-digit" }).format(d) : "";
}
monthYear(iso) {
return this.date(iso, { month: "short", year: "numeric" });
}
periodLabel(p) {
const a = parseIso(p.start).getFullYear(), b = parseIso(p.end).getFullYear();
return a === b ? String(a) : `${a}/${String(b).slice(2)}`;
}
}
function parseBulk(text) {
const rows = [], bad = [];
for (const raw of String(text || "").split(/\r?\n/)) {
const line = raw.trim();
if (!line) continue;
const m = line.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})(?:[ T,;]+(\d{1,2}):(\d{2}))?[\s;,\t]+(.+)$/) ||
line.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?[\s;,\t]+(.+)$/);
if (!m) { bad.push(line); continue; }
let y, mo, d;
if (line.match(/^\d{4}-/)) { [y, mo, d] = [m[1], m[2], m[3]].map(Number); }
else { [d, mo, y] = [m[1], m[2], m[3]].map(Number); if (y < 100) y += 2000; }
const value = parseNum(m[6].split(/[\s;\t]/)[0]);
const date = new Date(y, mo - 1, d, m[4] ? Number(m[4]) : 12, m[5] ? Number(m[5]) : 0);
if (Number.isNaN(value) || date.getMonth() !== mo - 1) { bad.push(line); continue; }
rows.push({ ts: isoMinute(date), value });
}
rows.sort((a, b) => a.ts.localeCompare(b.ts));
return { rows, bad };
}
const CHARTS = new Map();
let chartSeq = 0;
function niceStep(max, count) {
if (!(max > 0)) return 1;
const raw = max / count;
const mag = 10 ** Math.floor(Math.log10(raw));
const norm = raw / mag;
return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
}
function yAxis(max, h, pad, w, fmtTick) {
const step = niceStep(max, h < 180 ? 3 : 4);
const top = Math.max(step, Math.ceil(max / step) * step);
const ticks = [];
for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
const plotH = h - pad.t - pad.b;
const y = (v) => pad.t + plotH - (v / top) * plotH;
const grid = ticks
.map((v) => `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${pad.l - 8}" y="${y(v)}" text-anchor="end" dominant-baseline="middle">${fmtTick(v)}</text>`)
.join("");
return { y, top, grid };
}
function lineChart({ w, h, n, series, xLabels, fmtTick, tip, markers = [] }) {
const id = `c${++chartSeq}`;
const pad = { l: 48, r: 14, t: 12, b: 26 };
const max = Math.max(1e-9, ...series.flatMap((s) => s.values.filter((v) => v != null)));
const { y, grid } = yAxis(max, h, pad, w, fmtTick);
const plotW = w - pad.l - pad.r;
const x = (i) => pad.l + (n <= 1 ? 0 : (i / (n - 1)) * plotW);
const path = (vals, from, to, step) => {
let d = "", pen = false, prevY = null;
for (let i = from; i <= to && i < vals.length; i++) {
const v = vals[i];
if (v == null) { pen = false; continue; }
if (!pen) { d += `M${x(i).toFixed(1)},${y(v).toFixed(1)}`; pen = true; }
else if (step) d += `H${x(i).toFixed(1)}V${y(v).toFixed(1)}`;
else d += `L${x(i).toFixed(1)},${y(v).toFixed(1)}`;
prevY = v;
}
return d;
};
let marks = "";
for (const s of series) {
const last = s.values.length - 1;
const cut = s.dashFrom != null ? Math.min(s.dashFrom, last) : last;
const cls = `ln${s.faint ? " faint" : ""}`;
if (s.area) {
const top = path(s.values, 0, cut, s.step);
if (top) marks += `<path class="area" d="${top}V${y(0)}H${x(0)}Z" style="fill:${s.color}"/>`;
}
marks += `<path class="${cls}" d="${path(s.values, 0, cut, s.step)}" style="stroke:${s.color}"/>`;
if (s.dashFrom != null && s.dashFrom < last) {
marks += `<path class="${cls} dash" d="${path(s.values, cut, last, s.step)}" style="stroke:${s.color}"/>`;
}
if (s.endDot && s.values[cut] != null) {
marks += `<circle class="dot" cx="${x(cut)}" cy="${y(s.values[cut])}" r="4.5" style="fill:${s.color}"/>`;
}
}
const mk = markers.map((m) => `<line class="marker" x1="${x(m.i)}" x2="${x(m.i)}" y1="${pad.t}" y2="${h - pad.b}"/>`).join("");
const xl = (xLabels || []).map((l) => `<text class="tick" x="${x(l.i)}" y="${h - 8}" text-anchor="${l.anchor || "middle"}">${esc(l.label)}</text>`).join("");
CHARTS.set(id, {
kind: "line", n, pad, w, h, tip,
at: (px) => clamp(Math.round(((px - pad.l) / plotW) * (n - 1)), 0, n - 1),
xOf: x,
dots: (i) => series.filter((s) => !s.faint && s.values[i] != null).map((s) => ({ x: x(i), y: y(s.values[i]), color: s.color })),
});
return `<svg class="chart" data-chart="${id}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
${grid}${mk}${marks}${xl}
<line class="cross" x1="0" x2="0" y1="${pad.t}" y2="${h - pad.b}" visibility="hidden"/>
<g class="hoverdots"></g>
<rect class="hit" x="${pad.l}" y="0" width="${plotW}" height="${h}" fill="transparent"/>
</svg>`;
}
function barChart({ w, h, groups, fmtTick, tip, maxBar = 24, labelEvery = 1 }) {
const id = `c${++chartSeq}`;
const pad = { l: 48, r: 10, t: 12, b: 26 };
const totals = groups.flatMap((g) => g.stacks.map((s) => s.segments.reduce((a, b) => a + Math.max(0, b.v || 0), 0)));
const { y, grid } = yAxis(Math.max(1e-9, ...totals), h, pad, w, fmtTick);
const plotW = w - pad.l - pad.r;
const band = plotW / Math.max(1, groups.length);
const stacksN = Math.max(1, ...groups.map((g) => g.stacks.length));
const gap = 2;
const barW = Math.max(2, Math.min(maxBar, (band * 0.72 - gap * (stacksN - 1)) / stacksN));
const groupW = barW * stacksN + gap * (stacksN - 1);
let marks = "";
groups.forEach((g, gi) => {
const gx = pad.l + gi * band + (band - groupW) / 2;
g.stacks.forEach((s, si) => {
const bx = gx + si * (barW + gap);
let base = 0;
const segs = s.segments.filter((seg) => seg.v > 0);
segs.forEach((seg, k) => {
const y0 = y(base), y1 = y(base + seg.v);
const isTop = k === segs.length - 1;
const hgt = Math.max(0, y0 - y1 - (isTop ? 0 : gap));
if (hgt <= 0.2) { base += seg.v; return; }
const r = isTop ? Math.min(4, barW / 2, hgt) : 0;
const top = y0 - hgt;
const d = r
? `M${bx},${y0}V${top + r}Q${bx},${top} ${bx + r},${top}H${bx + barW - r}Q${bx + barW},${top} ${bx + barW},${top + r}V${y0}Z`
: `M${bx},${y0}V${top}H${bx + barW}V${y0}Z`;
marks += `<path class="bar${seg.est ? " est" : ""}" d="${d}" style="fill:${seg.color}"/>`;
base += seg.v;
});
});
});
const xl = groups
.map((g, gi) => (gi % labelEvery === 0 || gi === groups.length - 1) && g.label
? `<text class="tick" x="${pad.l + gi * band + band / 2}" y="${h - 8}" text-anchor="middle">${esc(g.label)}</text>` : "")
.join("");
CHARTS.set(id, {
kind: "bar", n: groups.length, pad, w, h, tip,
at: (px) => clamp(Math.floor((px - pad.l) / band), 0, groups.length - 1),
band: (i) => ({ x: pad.l + i * band, w: band }),
});
return `<svg class="chart" data-chart="${id}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
${grid}<rect class="bandhl" x="0" y="${pad.t}" width="0" height="${h - pad.t - pad.b}" visibility="hidden"/>${marks}${xl}
<rect class="hit" x="${pad.l}" y="0" width="${plotW}" height="${h}" fill="transparent"/>
</svg>`;
}
function bindCharts(root, tooltip) {
root.querySelectorAll("svg.chart").forEach((svg) => {
const model = CHARTS.get(svg.dataset.chart);
if (!model) return;
const hit = svg.querySelector(".hit");
const move = (e) => {
const r = svg.getBoundingClientRect();
const scale = model.w / r.width;
const px = (e.clientX - r.left) * scale;
const i = model.at(px);
if (model.kind === "line") {
const cx = model.xOf(i);
const cross = svg.querySelector(".cross");
cross.setAttribute("x1", cx); cross.setAttribute("x2", cx); cross.setAttribute("visibility", "visible");
svg.querySelector(".hoverdots").innerHTML = model.dots(i).map((d) => `<circle class="dot" cx="${d.x}" cy="${d.y}" r="4.5" style="fill:${d.color}"/>`).join("");
} else {
const b = model.band(i);
const hl = svg.querySelector(".bandhl");
hl.setAttribute("x", b.x); hl.setAttribute("width", b.w); hl.setAttribute("visibility", "visible");
}
const html = model.tip(i);
if (!html) { tooltip.hidden = true; return; }
tooltip.innerHTML = html;
tooltip.hidden = false;
const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
let left = e.clientX + 14;
if (left + tw > window.innerWidth - 8) left = e.clientX - tw - 14;
let top = e.clientY - th - 12;
if (top < 8) top = e.clientY + 16;
tooltip.style.transform = `translate(${Math.max(8, left)}px, ${top}px)`;
};
const leave = () => {
tooltip.hidden = true;
svg.querySelector(".cross")?.setAttribute("visibility", "hidden");
svg.querySelector(".bandhl")?.setAttribute("visibility", "hidden");
const hd = svg.querySelector(".hoverdots");
if (hd) hd.innerHTML = "";
};
hit.addEventListener("pointermove", move);
hit.addEventListener("pointerdown", move);
hit.addEventListener("pointerleave", leave);
});
}
function tipHtml(title, rows, foot) {
return `<div class="tt-title">${esc(title)}</div>${rows
.filter(Boolean)
.map(([c, l, v, cls]) => `<div class="tt-row ${cls || ""}">${c ? `<span class="key" style="background:${c}"></span>` : `<span class="key none"></span>`}<span class="tt-l">${esc(l)}</span><span class="tt-v">${esc(v)}</span></div>`)
.join("")}${foot ? `<div class="tt-foot">${esc(foot)}</div>` : ""}`;
}
const PANEL_CSS = `
:host{
--h-accent:var(--hearth-accent,var(--primary-color,#2a78d6));
--h-bg:var(--hearth-bg,var(--primary-background-color,#f4f4f1));
--h-surface:var(--hearth-surface,var(--card-background-color,#fff));
--h-surface-2:var(--hearth-surface-2,var(--secondary-background-color,#efefec));
--h-ink:var(--hearth-text,var(--primary-text-color,#141416));
--h-text-2:var(--hearth-text-2,var(--secondary-text-color,#62626a));
--h-muted:color-mix(in srgb,var(--h-text-2) 70%,transparent);
--h-line:color-mix(in srgb,var(--h-ink) 9%,transparent);
--h-radius:var(--hearth-radius,22px);
--h-radius-s:14px;
--h-radius-xs:10px;
--h-font:var(--hearth-font,"Hearth Sans","Figtree",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);
--h-float:0 12px 36px rgba(10,10,14,.20),0 2px 8px rgba(10,10,14,.08);
--good:#0f8a3c; --good-bg:color-mix(in srgb,#0f8a3c 12%,transparent);
--bad:#c93534; --bad-bg:color-mix(in srgb,#c93534 11%,transparent);
--warn:#a76500; --warn-bg:color-mix(in srgb,#eda100 18%,transparent);
--s1:#2a78d6; --s2:#eb6834; --s3:#1baf7a; --s4:#eda100; --s5:#e87ba4; --s6:#008300; --s7:#6250d6; --s8:#e34948;
--s-rest:color-mix(in srgb,var(--h-ink) 22%,var(--h-surface));
--s-old:color-mix(in srgb,var(--h-ink) 18%,var(--h-surface));
--k-electricity:#eda100; --k-gas:#eb6834; --k-water:#2a78d6; --k-heat:#e34948; --k-oil:#6250d6; --k-other:#1baf7a;
display:block;min-height:100vh;background:var(--h-bg);font-family:var(--h-font);color:var(--h-ink);
font-size:14px;line-height:1.4;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;
}
:host([dark]){
--good:#3fbf6e; --good-bg:color-mix(in srgb,#3fbf6e 16%,transparent);
--bad:#ef6b6a; --bad-bg:color-mix(in srgb,#ef6b6a 16%,transparent);
--warn:#e0a630; --warn-bg:color-mix(in srgb,#c98500 22%,transparent);
--s1:#3987e5; --s2:#d95926; --s3:#199e70; --s4:#c98500; --s5:#d55181; --s6:#0ca30c; --s7:#9085e9; --s8:#e66767;
--h-float:0 12px 36px rgba(0,0,0,.5),0 2px 8px rgba(0,0,0,.3);
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;outline:none}
button:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--h-accent);outline-offset:2px}
button:disabled{opacity:.45;cursor:default}
.ico{flex:none;display:block}
.lbl{font-size:12px;font-weight:500;color:var(--h-text-2);line-height:1.3}
.ttl{font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.25}
.h2{font-size:15px;font-weight:600;line-height:1.25}
.muted{color:var(--h-text-2)}
.num{font-variant-numeric:tabular-nums}
::selection{background:color-mix(in srgb,var(--h-accent) 28%,transparent)}
*{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--h-ink) 22%,transparent) transparent}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;height:56px;padding:0 16px 0 8px;background:var(--h-bg)}
.top .ttl{font-size:20px;font-weight:650;letter-spacing:-.02em;padding-left:8px}
.top .spacer{flex:1}
.wrap{max-width:1240px;margin:0 auto;padding:4px 24px 48px}
.meters{display:flex;gap:6px;overflow-x:auto;padding:2px 0 18px;scrollbar-width:none}
.meters::-webkit-scrollbar{display:none}
.chip{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px 0 12px;border-radius:99px;background:var(--h-surface);font-weight:600;font-size:14px;white-space:nowrap;color:var(--h-text-2);transition:background .15s,color .15s}
.chip:hover{color:var(--h-ink)}
.chip.sel{background:var(--h-ink);color:var(--h-surface)}
.chip.icon-only{padding:0;width:38px;justify-content:center}
.chip .dotk{width:8px;height:8px;border-radius:50%}
.grid{display:grid;gap:16px}
.g-meters{grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}
.g-kpi{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.g-2{grid-template-columns:repeat(auto-fit,minmax(420px,1fr))}
.section{margin-top:28px}
.section > .h2{margin:0 4px 10px}
.card{background:var(--h-surface);border-radius:var(--h-radius);padding:20px;position:relative;min-width:0}
.card.tight{padding:16px}
.card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
.card-head .sub{margin-top:2px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:99px;font-weight:600;font-size:14px;background:var(--h-surface-2);color:var(--h-ink);transition:background .15s,transform .12s;white-space:nowrap}
.btn:hover{background:color-mix(in srgb,var(--h-ink) 10%,var(--h-surface-2))}
.btn:active{transform:scale(.97)}
.btn.primary{background:var(--h-ink);color:var(--h-surface)}
.btn.primary:hover{background:color-mix(in srgb,var(--h-ink) 86%,var(--h-surface))}
.btn.danger{background:var(--bad-bg);color:var(--bad)}
.btn.sm{height:34px;padding:0 12px;font-size:13px}
.btn.ghost{background:transparent}
.btn.ghost:hover{background:var(--h-surface-2)}
.ibtn{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--h-text-2);transition:background .15s,color .15s;flex:none}
.ibtn:hover{background:var(--h-surface-2);color:var(--h-ink)}
.pill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap;background:var(--h-surface-2);color:var(--h-text-2)}
.pill.good{background:var(--good-bg);color:var(--good)}
.pill.bad{background:var(--bad-bg);color:var(--bad)}
.pill.warn{background:var(--warn-bg);color:var(--warn)}
.seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:21px;background:var(--h-surface-2)}
.seg button{display:flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border-radius:99px;font-size:13px;font-weight:600;color:var(--h-text-2);transition:background .15s,color .15s;white-space:nowrap}
.seg button:hover{color:var(--h-ink)}
.seg button.sel{background:var(--h-surface);color:var(--h-ink);box-shadow:0 1px 3px rgba(10,10,14,.12)}
.field{display:flex;flex-direction:column;gap:6px;min-width:0}
.field > .lbl{padding-left:2px}
.field > .seg,.field > .stepper{align-self:flex-start}
.input{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px;border-radius:var(--h-radius-xs);background:var(--h-surface-2);transition:box-shadow .15s;min-width:0}
.input:focus-within{box-shadow:inset 0 0 0 2px var(--h-accent)}
.input input{flex:1;min-width:0;border:0;background:none;font:inherit;color:var(--h-ink);outline:none;height:100%;font-variant-numeric:tabular-nums}
.input input::placeholder,.textarea::placeholder{color:var(--h-muted)}
.input .suffix{color:var(--h-text-2);font-size:13px;white-space:nowrap}
.input.big{height:56px}
.input.big input{font-size:24px;font-weight:600;letter-spacing:-.02em}
.input.invalid{box-shadow:inset 0 0 0 2px var(--bad)}
button.input{width:100%;text-align:left;font-weight:500;cursor:pointer}
button.input:hover{background:color-mix(in srgb,var(--h-ink) 7%,var(--h-surface-2))}
button.input .ico{color:var(--h-text-2)}
.textarea{width:100%;min-height:132px;resize:vertical;border:0;border-radius:var(--h-radius-xs);background:var(--h-surface-2);padding:12px 14px;font:inherit;font-variant-numeric:tabular-nums;color:var(--h-ink);outline:none;line-height:1.6}
.textarea:focus{box-shadow:inset 0 0 0 2px var(--h-accent)}
.row{display:flex;align-items:center;gap:12px}
.row.wrap-ok{flex-wrap:wrap}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px 14px}
.switch{width:44px;height:26px;border-radius:99px;background:color-mix(in srgb,var(--h-ink) 16%,transparent);position:relative;transition:background .2s;flex:none}
.switch::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s ease-out}
.switch.on{background:var(--h-accent)}
.switch.on::after{transform:translateX(18px)}
.stepper{display:inline-flex;align-items:center;gap:2px;height:44px;padding:4px;border-radius:var(--h-radius-xs);background:var(--h-surface-2)}
.stepper button{width:36px;height:36px;border-radius:8px;display:grid;place-items:center;color:var(--h-text-2)}
.stepper button:hover{background:var(--h-surface);color:var(--h-ink)}
.stepper .sv{min-width:64px;text-align:center;font-weight:600}
.toggle-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px}
.badge{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;color:var(--h-ink);background:color-mix(in srgb,var(--kc) 22%,var(--h-surface))}
.badge.sm{width:32px;height:32px;border-radius:10px}
.meter-card{display:flex;flex-direction:column;gap:18px;cursor:pointer;transition:transform .15s}
.meter-card:hover{transform:translateY(-1px)}
.mc-head{display:flex;align-items:center;gap:12px}
.mc-head .grow{flex:1;min-width:0}
.mc-head .ttl,.mc-head .lbl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.big{font-size:34px;font-weight:650;letter-spacing:-.035em;line-height:1}
.big.md{font-size:26px}
.figure{display:flex;flex-direction:column;gap:6px}
.figure .line{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mini{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.mini .v{font-size:15px;font-weight:600;margin-top:3px;white-space:nowrap}
.progress{display:flex;flex-direction:column;gap:6px}
.bar-track{height:8px;border-radius:99px;background:var(--h-surface-2);overflow:hidden}
.bar-fill{height:100%;border-radius:99px;background:var(--h-ink)}
.progress .ends{display:flex;justify-content:space-between}
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:64px 24px;text-align:center}
.empty .badge{width:64px;height:64px;border-radius:20px}
.kpi{display:flex;flex-direction:column;gap:10px}
.kpi .sub{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.vs{display:flex;flex-direction:column;gap:8px;margin-top:2px}
.vs .vrow{display:grid;grid-template-columns:72px 1fr auto;gap:10px;align-items:center}
.vs .bar-track{height:10px}
.legend{display:flex;flex-wrap:wrap;gap:6px 14px}
.legend .it{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:var(--h-text-2)}
.key{width:10px;height:10px;border-radius:3px;flex:none}
.key.line{height:3px;border-radius:2px;width:14px}
.key.est{opacity:.4}
.chart-slot{min-height:180px;position:relative}
svg.chart{display:block;overflow:visible;touch-action:pan-y}
svg.chart .grid{stroke:var(--h-line);stroke-width:1}
svg.chart .tick{fill:var(--h-text-2);font-size:11px;font-weight:500}
svg.chart .ln{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
svg.chart .ln.faint{stroke-width:1.5;opacity:.9}
svg.chart .ln.dash{stroke-dasharray:4 5;opacity:.85}
svg.chart .area{opacity:.1}
svg.chart .dot{stroke:var(--h-surface);stroke-width:2}
svg.chart .bar.est{opacity:.38}
svg.chart .cross,svg.chart .marker{stroke:color-mix(in srgb,var(--h-ink) 35%,transparent);stroke-width:1}
svg.chart .bandhl{fill:color-mix(in srgb,var(--h-ink) 5%,transparent)}
.tooltip{position:fixed;left:0;top:0;z-index:30;pointer-events:none;background:var(--h-surface);color:var(--h-ink);border-radius:12px;padding:10px 12px;box-shadow:var(--h-float);min-width:170px;font-size:13px}
.tt-title{font-weight:600;margin-bottom:6px}
.tt-row{display:grid;grid-template-columns:10px 1fr auto;gap:8px;align-items:center;line-height:1.7}
.tt-row .key{width:10px;height:10px}
.tt-row .key.none{background:transparent}
.tt-row.est .key{opacity:.4}
.tt-l{color:var(--h-text-2)}
.tt-v{font-weight:600;text-align:right}
.tt-foot{margin-top:6px;color:var(--h-text-2);font-size:12px}
.split{display:flex;height:14px;gap:2px;border-radius:99px;overflow:hidden;margin:4px 0 14px}
.split > div{height:100%}
.split-list{display:grid;gap:2px}
.split-list .it{display:grid;grid-template-columns:10px 1fr auto 52px;gap:10px;align-items:center;min-height:30px}
.split-list .it span:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.table{width:100%;border-collapse:collapse}
.table th{font-size:12px;font-weight:500;color:var(--h-text-2);text-align:left;padding:0 10px 8px}
.table td{padding:0 10px;height:46px;border-top:1px solid var(--h-line);white-space:nowrap}
.table .r{text-align:right}
.table tr.cur td{font-weight:600}
.table td.note{white-space:normal;color:var(--h-text-2);max-width:260px}
.table td.act{width:84px;text-align:right}
.table td.act .row{gap:2px;justify-content:flex-end}
.table tr:hover td.act .ibtn{color:var(--h-ink)}
.scroll-x{overflow-x:auto;margin:0 -10px}
.signed.good{color:var(--good)} .signed.bad{color:var(--bad)}
.settings{display:grid;grid-template-columns:repeat(auto-fit,minmax(460px,1fr));gap:16px;align-items:start}
.settings .card{display:flex;flex-direction:column;gap:18px}
.tariff{display:flex;flex-direction:column;gap:14px;padding:16px;border-radius:16px;background:color-mix(in srgb,var(--h-surface-2) 55%,var(--h-surface))}
.tariff .head{display:flex;align-items:center;justify-content:space-between}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.echip{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 6px 0 12px;border-radius:99px;background:var(--h-surface-2);font-size:13px;font-weight:500;max-width:100%}
.echip > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.echip .ibtn{width:26px;height:26px}
.echip.off{opacity:.5;text-decoration:line-through}
.savebar{position:sticky;bottom:16px;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;padding:10px 10px 10px 20px;border-radius:99px;background:var(--h-ink);color:var(--h-surface);box-shadow:var(--h-float)}
.savebar .btn{background:color-mix(in srgb,var(--h-surface) 14%,transparent);color:var(--h-surface)}
.savebar .btn.primary{background:var(--h-surface);color:var(--h-ink)}
.warnbox{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--warn-bg);color:var(--warn);font-weight:500;margin-bottom:16px}
.scrim{position:fixed;inset:0;z-index:20;background:rgba(10,10,14,.38);display:flex;align-items:center;justify-content:center;padding:16px;animation:fade .15s ease-out}
.dialog{width:min(480px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--h-surface);border-radius:24px;padding:22px;box-shadow:var(--h-float);display:flex;flex-direction:column;gap:18px;animation:rise .18s ease-out}
.dialog.wide{width:min(560px,100%)}
.dialog .dh{display:flex;align-items:center;gap:12px}
.dialog .dh .grow{flex:1;min-width:0}
.dialog .actions{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}
.ref{display:flex;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:14px;background:var(--h-surface-2)}
.list{display:flex;flex-direction:column;gap:2px;max-height:380px;overflow:auto;margin:0 -6px}
.list button{display:flex;align-items:center;gap:12px;min-height:50px;padding:6px 10px;border-radius:12px;text-align:left}
.list button:hover{background:var(--h-surface-2)}
.list button .grow{flex:1;min-width:0}
.list button .grow > div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.check{width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:var(--h-surface-2);color:transparent;flex:none;transition:background .15s}
.check.on{background:var(--h-accent);color:#fff}
.pop{position:fixed;z-index:25;background:var(--h-surface);border-radius:18px;padding:14px;box-shadow:var(--h-float);width:292px;animation:rise .14s ease-out}
.cal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cal .wd{font-size:11px;color:var(--h-text-2);text-align:center;height:24px;line-height:24px}
.cal button{height:36px;border-radius:10px;font-weight:500;font-size:13px}
.cal button:hover{background:var(--h-surface-2)}
.cal button.out{color:var(--h-muted)}
.cal button.today{box-shadow:inset 0 0 0 1.5px var(--h-line)}
.cal button.sel{background:var(--h-ink);color:var(--h-surface)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;background:var(--h-ink);color:var(--h-surface);padding:0 18px;height:44px;display:flex;align-items:center;gap:10px;border-radius:99px;font-weight:600;box-shadow:var(--h-float);animation:rise .18s ease-out}
.toast.bad{background:var(--bad);color:#fff}
.rot180{transform:rotate(180deg)}
.rot90{transform:rotate(90deg)}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.toast{animation:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media (max-width:720px){
.wrap{padding:4px 12px 40px}
.g-2,.settings{grid-template-columns:1fr}
.g-meters{grid-template-columns:1fr}
.g-kpi{grid-template-columns:1fr 1fr;gap:10px}
.g-kpi > .card:first-child{grid-column:1/-1}
.g-kpi .big.md{font-size:22px}
.g-kpi .card{padding:14px}
.card{padding:16px}
.big{font-size:30px}
.top{padding-right:8px}
.hide-narrow{display:none}
}
`;
const PERIOD_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)"];
const SOURCE_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)", "var(--s6)", "var(--s7)"];
const UNIT_CLASS = { kWh: "energy", Wh: "energy", MWh: "energy", "m³": "volume", L: "volume" };
const DEVICE_CLASS_FOR = { energy: ["energy"], volume: ["gas", "water", "volume"] };
class HearthEnergyPanel extends HTMLElement {
constructor() {
super();
this.attachShadow({ mode: "open" });
this.s = { view: "all", tab: "overview", metric: "consumption", bulk: "", draft: null, dirty: false, dialog: null, pop: null, toast: null };
this.data = null;
this._width = 0;
}
set hass(hass) {
const first = !this._hass;
this._hass = hass;
const dark = !!hass?.themes?.darkMode;
if (dark !== this.hasAttribute("dark")) this.toggleAttribute("dark", dark);
if (first) this._init();
const mb = this.shadowRoot.querySelector("ha-menu-button");
if (mb) { mb.hass = hass; mb.narrow = this.narrow; }
}
get hass() { return this._hass; }
set narrow(v) { this._narrow = v; const mb = this.shadowRoot?.querySelector("ha-menu-button"); if (mb) mb.narrow = v; }
get narrow() { return this._narrow; }
set panel(p) { this._panel = p; }
set route(r) { this._route = r; }
connectedCallback() {
if (this._hass && !this._unsub) this._subscribe();
this._ro ||= new ResizeObserver(() => {
const w = this.shadowRoot.querySelector(".wrap")?.clientWidth || 0;
if (Math.abs(w - this._width) > 8) { this._width = w; this.fillCharts(); }
});
const wrap = this.shadowRoot.querySelector(".wrap");
if (wrap) this._ro.observe(wrap);
}
disconnectedCallback() {
this._unsubscribe();
this._ro?.disconnect();
}
_init() {
const lang = (this._hass.locale?.language || this._hass.language || "en").split("-")[0];
this.lang = STRINGS[lang] ? lang : "en";
this.fmt = new Fmt(this._hass.locale?.language || this.lang, this._hass.config?.currency || "EUR");
const font = document.createElement("style");
font.textContent = `@font-face{font-family:"Hearth Sans";src:url(data:font/woff2;base64,${HEARTH_FONT_B64}) format("woff2");font-weight:300 900;font-style:normal;font-display:swap}`;
if (!document.getElementById("hearth-font")) { font.id = "hearth-font"; document.head.appendChild(font); }
this.shadowRoot.innerHTML = `<style>${PANEL_CSS}</style>
<div class="top"><ha-menu-button></ha-menu-button><div class="ttl">${esc(this.t("title"))}</div><div class="spacer"></div></div>
<div class="wrap"><nav class="meters"></nav><main></main></div>
<div class="tooltip" hidden></div><div class="layer"></div>`;
const mb = this.shadowRoot.querySelector("ha-menu-button");
mb.hass = this._hass; mb.narrow = this.narrow;
this._readUrl();
this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
this.shadowRoot.addEventListener("keydown", (e) => this._onKey(e));
window.addEventListener("location-changed", () => { this._readUrl(); this.render(); });
this.render();
this._subscribe();
this.connectedCallback();
}
async _subscribe() {
if (this._unsub || !this._hass?.connection) return;
try {
this._unsub = await this._hass.connection.subscribeMessage((payload) => this._onData(payload), { type: "hearth_energy/subscribe" });
} catch (err) {
this.data = { loaded: false, error: err?.message || String(err) };
this.render();
}
}
_unsubscribe() {
if (this._unsub) { Promise.resolve(this._unsub).then((u) => u && u()).catch(() => {}); this._unsub = null; }
}
_onData(payload) {
this.data = payload;
this.fmt.currency = payload.currency || this.fmt.currency;
if (this.s.view !== "all" && this.s.view !== "new" && !this.meter(this.s.view)) this.s.view = "all";
if (this.s.tab === "settings" && this.s.dirty) { this.renderNav(); return; }
this.render();
}
t(key, vars) {
let s = STRINGS[this.lang]?.[key] ?? STRINGS.en[key] ?? key;
if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
return s;
}
meter(id) { return this.data?.meters?.find((m) => m.id === id); }
result(id) { return this.data?.results?.[id]; }
get isAdmin() { return this.data?.is_admin ?? this._hass?.user?.is_admin; }
kindLabel(k) { return this.t(`kind_${k}`); }
billingUnit(m) {
if (m.kind === "gas" && m.unit === "m³") return "kWh";
if (m.unit === "L" && m.kind === "water") return "m³";
return m.unit;
}
priceInCent(m) { return this.billingUnit(m) === "kWh"; }
entityName(id) {
const st = this._hass.states[id];
return st?.attributes?.friendly_name || id;
}
areaOf(id) {
const reg = this._hass.entities?.[id];
const areaId = reg?.area_id || (reg?.device_id && this._hass.devices?.[reg.device_id]?.area_id);
return areaId ? this._hass.areas?.[areaId]?.name || areaId : "";
}
q(sel) { return this.shadowRoot.querySelector(sel); }
_readUrl() {
const base = this._panel?.url_path || "hearth-energy";
const parts = location.pathname.split("/").filter(Boolean);
const i = parts.indexOf(base);
const [view, tab] = i >= 0 ? parts.slice(i + 1) : [];
this.s.view = view || "all";
this.s.tab = ["overview", "readings", "settings"].includes(tab) ? tab : "overview";
}
_writeUrl() {
const base = this._panel?.url_path || "hearth-energy";
let p = `/${base}`;
if (this.s.view !== "all") p += `/${this.s.view}`;
if (this.s.view !== "all" && this.s.tab !== "overview") p += `/${this.s.tab}`;
if (location.pathname !== p) history.replaceState(history.state, "", p);
}
go(view, tab = "overview") {
this.s.view = view;
this.s.tab = tab;
this.s.dirty = false;
this.s.draft = null;
this.s.bulk = "";
if (view === "new") { this.s.tab = "settings"; this.s.draft = this.newDraft(); }
else if (tab === "settings") this.s.draft = this.toDraft(this.meter(view));
this._writeUrl();
this.render();
this.q(".wrap")?.scrollIntoView?.({ block: "start" });
}
toast(text, bad = false) {
this.s.toast = { text, bad };
this.renderLayer();
clearTimeout(this._toastT);
this._toastT = setTimeout(() => { this.s.toast = null; this.renderLayer(); }, 2600);
}
async ws(msg) {
try {
return await this._hass.callWS(msg);
} catch (err) {
this.toast(`${this.t("error")}: ${err?.message || err?.code || err}`, true);
throw err;
}
}
render() {
if (!this.shadowRoot.querySelector("main")) return;
this.renderNav();
const main = this.q("main");
if (!this.data) main.innerHTML = `<div class="empty muted">${esc(this.t("loading"))}</div>`;
else if (this.data.loaded === false) main.innerHTML = `<div class="empty muted">${esc(this.data.error || this.t("not_loaded"))}</div>`;
else if (this.s.view === "all") main.innerHTML = this.viewAll();
else if (this.s.view === "new") main.innerHTML = this.viewSettings(true);
else {
if (this.s.tab === "settings" && !this.s.draft) this.s.draft = this.toDraft(this.meter(this.s.view));
main.innerHTML = this.viewMeter();
}
this.fillCharts();
this.renderLayer();
}
renderNav() {
const nav = this.q("nav.meters");
if (!nav) return;
const meters = this.data?.meters || [];
const chip = (id, label, icon, kind) =>
`<button class="chip ${this.s.view === id ? "sel" : ""}" data-act="go" data-view="${id}">${icon ? ico(icon, 16) : ""}${esc(label)}</button>`;
nav.innerHTML = [
chip("all", this.t("all"), "layout-dashboard"),
...meters.map((m) => chip(m.id, m.name, KIND_ICON[m.kind], m.kind)),
this.isAdmin && this.data?.loaded ? `<button class="chip icon-only ${this.s.view === "new" ? "sel" : ""}" data-act="go" data-view="new" aria-label="${esc(this.t("add_meter"))}">${ico("plus", 18)}</button>` : "",
].join("");
}
viewAll() {
const meters = this.data.meters || [];
if (!meters.length) {
return `<div class="card empty"><div class="badge" style="--kc:var(--k-electricity)">${ico("zap", 28)}</div>
<div class="ttl">${esc(this.t("no_meters"))}</div>
${this.isAdmin ? `<button class="btn primary" data-act="go" data-view="new">${ico("plus", 18)}${esc(this.t("add_meter"))}</button>` : ""}</div>`;
}
const sums = { balance: 0, cost: 0, payment: 0, n: 0 };
for (const m of meters) {
const s = this.result(m.id)?.summary;
if (!s) continue;
if (s.balance_forecast != null) { sums.balance += s.balance_forecast; sums.cost += s.cost_forecast; sums.n++; }
sums.payment += s.monthly_payment || 0;
}
const totals = meters.length > 1 && sums.n ? `<div class="grid g-kpi" style="margin-bottom:16px">
${this.kpiBalance(this.t("total_balance"), sums.balance)}
<div class="card kpi"><div class="lbl">${esc(this.t("cost_forecast"))}</div><div class="big md">${this.fmt.money(sums.cost)}</div></div>
<div class="card kpi"><div class="lbl">${esc(this.t("payment"))}</div><div class="big md">${this.fmt.money(sums.payment)}</div><div class="lbl">${esc(this.t("per_month"))}</div></div>
</div>` : "";
return `${totals}<div class="grid g-meters">${meters.map((m) => this.meterCard(m)).join("")}</div>`;
}
balancePill(v) {
if (v == null) return "";
const good = v >= 0;
return `<span class="pill ${good ? "good" : "bad"}">${ico("arrow-up-right", 13, good ? "" : "rot90")}${esc(this.t(good ? "credit" : "due"))}</span>`;
}
kpiBalance(label, v) {
return `<div class="card kpi"><div class="lbl">${esc(label)}</div>
<div class="figure"><div class="line"><span class="big md">${v == null ? "-" : this.fmt.signedMoney(v)}</span>${this.balancePill(v)}</div></div></div>`;
}
meterCard(m) {
const r = this.result(m.id);
const s = r?.summary || {};
const due = this.isDue(m, r);
const last = r?.last_reading;
return `<article class="card meter-card" data-act="go" data-view="${m.id}" tabindex="0">
<div class="mc-head">
<div class="badge" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 22)}</div>
<div class="grow"><div class="ttl">${esc(m.name)}</div>
<div class="lbl">${last ? `${this.fmt.auto(last.value)} ${esc(m.unit)}` : esc(this.kindLabel(m.kind))}</div></div>
<button class="btn sm" data-act="read" data-id="${m.id}">${ico("pencil", 15)}${esc(this.t("read_now"))}</button>
</div>
<div class="figure">
<div class="lbl">${esc(this.t("balance"))}</div>
<div class="line">${s.balance_forecast == null ? `<span class="big muted">-</span><span class="pill">${esc(this.t("need_two"))}</span>` : `<span class="big">${this.fmt.signedMoney(s.balance_forecast)}</span>${this.balancePill(s.balance_forecast)}`}${due ? `<span class="pill warn">${ico("bell", 13)}${esc(this.t("reading_due"))}</span>` : ""}</div>
</div>
${this.progress(s)}
<div class="mini">
<div><div class="lbl">${esc(this.t("consumption_so_far"))}</div><div class="v">${this.fmt.auto(s.consumption_to_date)} ${esc(m.unit)}</div></div>
<div><div class="lbl">${esc(this.t("cost_forecast"))}</div><div class="v">${this.fmt.money(s.cost_forecast)}</div></div>
<div><div class="lbl">${esc(this.t("paid_so_far"))}</div><div class="v">${this.fmt.money(s.paid_to_date)}</div></div>
</div>
</article>`;
}
progress(s) {
if (!s.period_start) return "";
return `<div class="progress">
<div class="bar-track"><div class="bar-fill" style="width:${clamp((s.progress || 0) * 100, 0, 100)}%"></div></div>
<div class="ends lbl"><span>${this.fmt.date(s.period_start)}</span><span>${esc(this.t("day_of", { a: s.elapsed_days, b: s.period_days }))}</span><span>${this.fmt.date(s.period_end)}</span></div>
</div>`;
}
isDue(m, r) {
const n = Number(m.reading_interval || 0);
if (!n) return false;
return r?.days_since_reading == null || r.days_since_reading >= n;
}
viewMeter() {
const m = this.meter(this.s.view);
if (!m) return "";
const tabs = [["overview", this.t("overview")], ["readings", this.t("readings")], ...(this.isAdmin ? [["settings", this.t("settings")]] : [])];
const head = `<div class="row wrap-ok" style="justify-content:space-between;margin-bottom:18px">
<div class="seg">${tabs.map(([k, l]) => `<button class="${this.s.tab === k ? "sel" : ""}" data-act="tab" data-tab="${k}">${esc(l)}</button>`).join("")}</div>
<button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button>
</div>`;
if (this.s.tab === "readings") return head + this.viewReadings(m);
if (this.s.tab === "settings") return head + this.viewSettings(false);
return head + this.viewOverview(m);
}
viewOverview(m) {
const r = this.result(m.id);
if (!r) return `<div class="card empty muted">${esc(this.t("loading"))}</div>`;
const s = r.summary;
const warn = this.warnings(r);
if ((r.readings || []).length < 2) {
return `${warn}<div class="card empty"><div class="badge" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 28)}</div>
<div class="ttl">${esc(this.t("need_two"))}</div>
<button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button></div>`;
}
const vs = s.vs_last_period;
const vsPill = vs == null ? "" : `<span class="pill ${vs > 0.03 ? "bad" : vs < -0.03 ? "good" : ""}">${esc(this.fmt.pct(vs))} ${esc(this.t("vs_last"))}</span>`;
const paidMax = Math.max(s.cost_forecast || 0, s.paid_total || 0, 1);
const sugg = s.suggested_payment;
const kpis = `<div class="grid g-kpi">
<div class="card kpi"><div class="lbl">${esc(this.t("balance"))}</div>
<div class="line row wrap-ok" style="gap:10px"><span class="big">${s.balance_forecast == null ? "-" : this.fmt.signedMoney(s.balance_forecast)}</span>${this.balancePill(s.balance_forecast)}</div>
<div class="vs">
<div class="vrow"><span class="lbl">${esc(this.t("cost"))}</span><div class="bar-track"><div class="bar-fill" style="width:${((s.cost_forecast || 0) / paidMax) * 100}%;background:var(--s1)"></div></div><span class="num">${this.fmt.money(s.cost_forecast)}</span></div>
<div class="vrow"><span class="lbl">${esc(this.t("payments_total"))}</span><div class="bar-track"><div class="bar-fill" style="width:${((s.paid_total || 0) / paidMax) * 100}%;background:var(--s2)"></div></div><span class="num">${this.fmt.money(s.paid_total)}</span></div>
</div>
</div>
<div class="card kpi"><div class="lbl">${esc(this.t("consumption_so_far"))}</div>
<div class="big md">${this.fmt.auto(s.consumption_to_date)} <span class="lbl">${esc(m.unit)}</span></div>
<div class="sub">${vsPill}<span class="pill">${this.fmt.auto(s.avg_daily)} ${esc(m.unit)} ${esc(this.t("per_day"))}</span></div>
</div>
<div class="card kpi"><div class="lbl">${esc(this.t("consumption_forecast"))}</div>
<div class="big md">${this.fmt.auto(s.consumption_forecast)} <span class="lbl">${esc(m.unit)}</span></div>
<div class="sub">${m.factor && m.factor !== 1 && this.billingUnit(m) !== m.unit ? `<span class="pill">${this.fmt.auto(s.billing_consumption_forecast)} ${esc(this.billingUnit(m))}</span>` : ""}<span class="pill">${esc(this.t("cost_so_far"))} ${this.fmt.money(s.cost_to_date)}</span></div>
</div>
<div class="card kpi"><div class="lbl">${esc(this.t("payment"))}</div>
<div class="big md">${this.fmt.money(s.monthly_payment)}</div>
<div class="sub">${sugg != null ? `<span class="pill ${sugg > (s.monthly_payment || 0) ? "warn" : "good"}">${esc(this.t("suggested"))} ${this.fmt.money(sugg)}</span>` : ""}</div>
</div>
</div>`;
const prog = `<div class="card tight" style="margin-top:16px">${this.progress(s)}</div>`;
const periods = this.chartPeriods(r);
const metricSeg = `<div class="seg">${["consumption", "cost"].map((k) => `<button class="${this.s.metric === k ? "sel" : ""}" data-act="metric" data-metric="${k}">${esc(this.t(k))}</button>`).join("")}</div>`;
const legendPeriods = `<div class="legend">${periods.map((p) => `<span class="it"><span class="key line" style="background:${p.color}"></span>${esc(p.label)}</span>`).join("")}</div>`;
const hasSources = (r.sources || []).length > 0;
return `${warn}${kpis}${prog}
<div class="grid g-2 section">
<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_cumulative"))}</div><div class="lbl sub">${esc(this.t("ch_cumulative_sub"))}, ${esc(m.unit)}</div></div>${legendPeriods}</div><div class="chart-slot" data-slot="cumulative"></div></div>
<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_cost"))}</div><div class="lbl sub">${esc(this.fmt.periodLabel(r.periods.find((p) => p.status === "current")))}</div></div>
<div class="legend"><span class="it"><span class="key line" style="background:var(--s1)"></span>${esc(this.t("cost"))}</span><span class="it"><span class="key line" style="background:var(--s2)"></span>${esc(this.t("payments_total"))}</span></div></div>
<div class="chart-slot" data-slot="cost"></div></div>
</div>
<div class="card section"><div class="card-head"><div><div class="h2">${esc(this.t("ch_months"))}</div>
<div class="legend" style="margin-top:6px">${periods.slice(0, 3).map((p) => `<span class="it"><span class="key" style="background:${p.color}"></span>${esc(p.label)}</span>`).join("")}<span class="it"><span class="key est" style="background:var(--h-ink)"></span>${esc(this.t("estimated"))}</span></div></div>${metricSeg}</div>
<div class="chart-slot" data-slot="months"></div></div>
<div class="grid g-2 section">
<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_daily"))}</div><div class="lbl sub">${esc(m.unit)}</div></div>${this.dailyLegend(r)}</div><div class="chart-slot" data-slot="daily"></div></div>
${hasSources ? `<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_split"))}</div><div class="lbl sub">${esc(this.fmt.periodLabel(r.periods.find((p) => p.status === "current")))}</div></div></div>${this.splitView(m, r)}</div>`
: `<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_forecast"))}</div><div class="lbl sub">${esc(m.unit)}</div></div></div><div class="chart-slot" data-slot="forecast"></div></div>`}
</div>
${hasSources ? `<div class="card section"><div class="card-head"><div><div class="h2">${esc(this.t("ch_forecast"))}</div><div class="lbl sub">${esc(m.unit)}</div></div></div><div class="chart-slot" data-slot="forecast"></div></div>` : ""}
<div class="card section"><div class="card-head"><div class="h2">${esc(this.t("ch_periods"))}</div></div>${this.periodTable(m, r)}</div>`;
}
warnings(r) {
const codes = new Set((r.warnings || []).map((w) => w.code));
const out = [];
if (codes.has("sources_exceed_meter")) out.push(this.t("warn_sources"));
if (codes.has("reading_decreased") || codes.has("replacement_below_previous")) out.push(this.t("warn_decreased"));
return out.map((t) => `<div class="warnbox">${ico("bell", 18)}<span>${esc(t)}</span></div>`).join("");
}
chartPeriods(r) {
const list = r.periods.filter((p) => p.status !== "next" && p.has_data).reverse();
return list.map((p, i) => ({ ...p, color: i < 3 ? PERIOD_COLORS[i] : "var(--s-old)", faint: i >= 3, label: this.fmt.periodLabel(p) }));
}
dailyLegend(r) {
const src = r.sources || [];
if (!src.length) return `<div class="legend"><span class="it"><span class="key" style="background:var(--s1)"></span>${esc(this.t("actual"))}</span><span class="it"><span class="key est" style="background:var(--s1)"></span>${esc(this.t("estimated"))}</span></div>`;
return "";
}
splitView(m, r) {
const sp = r.split || { total: 0, sources: {}, rest: 0 };
const total = sp.total || 0;
const src = r.sources || [];
const items = src.map((id, i) => ({ id, name: this.entityName(id), v: sp.sources[id] || 0, color: SOURCE_COLORS[i % SOURCE_COLORS.length] }));
items.push({ id: "_rest", name: this.t("unmetered"), v: sp.rest || 0, color: "var(--s-rest)" });
const shown = items.filter((x) => x.v > 0);
if (!total) return `<div class="empty muted">${esc(this.t("no_data"))}</div>`;
return `<div class="split">${shown.map((x) => `<div style="flex:${x.v};background:${x.color}"></div>`).join("")}</div>
<div class="split-list">${items.map((x) => `<div class="it"><span class="key" style="background:${x.color}"></span><span>${esc(x.name)}</span><span class="num muted">${this.fmt.auto(x.v)} ${esc(m.unit)}</span><span class="num" style="text-align:right;font-weight:600">${this.fmt.pct(x.v / total, false)}</span></div>`).join("")}</div>`;
}
periodTable(m, r) {
const rows = r.periods.filter((p) => p.has_data).slice().reverse();
const bal = (p) => `<span class="signed ${p.balance >= 0 ? "good" : "bad"}">${this.fmt.signedMoney(p.balance)}</span>`;
return `<div class="scroll-x"><table class="table">
<thead><tr><th>${esc(this.t("period"))}</th><th class="r">${esc(this.t("consumption"))}</th><th class="r">${esc(this.t("avg_day"))}</th><th class="r">${esc(this.t("cost"))}</th><th class="r">${esc(this.t("payments_total"))}</th><th class="r">${esc(this.t("balance"))}</th><th class="r">${esc(this.t("coverage"))}</th></tr></thead>
<tbody>${rows.map((p) => `<tr class="${p.status === "current" ? "cur" : ""}">
<td>${esc(this.fmt.periodLabel(p))} ${p.status === "current" ? `<span class="pill">${esc(this.t("current"))}</span>` : p.status === "next" ? `<span class="pill">${esc(this.t("forecast"))}</span>` : ""}</td>
<td class="r">${this.fmt.auto(p.consumption)} ${esc(m.unit)}</td>
<td class="r">${this.fmt.auto(p.avg_daily)}</td>
<td class="r">${this.fmt.money(p.cost_total)}</td>
<td class="r">${p.paid_total ? this.fmt.money(p.paid_total) : "-"}</td>
<td class="r">${p.paid_total ? bal(p) : "-"}</td>
<td class="r">${p.status === "next" ? "-" : this.fmt.pct(p.coverage, false)}</td></tr>`).join("")}</tbody></table></div>`;
}
fillCharts() {
const slots = this.shadowRoot.querySelectorAll(".chart-slot[data-slot]");
if (!slots.length) return;
const m = this.meter(this.s.view);
const r = m && this.result(m.id);
if (!r) return;
CHARTS.clear();
slots.forEach((slot) => {
const w = Math.max(260, Math.floor(slot.clientWidth));
const fn = { cumulative: this.chCumulative, cost: this.chCost, months: this.chMonths, daily: this.chDaily, forecast: this.chForecast }[slot.dataset.slot];
slot.innerHTML = fn ? fn.call(this, m, r, w) : "";
});
bindCharts(this.shadowRoot, this.q(".tooltip"));
}
monthTicks(startIso, n, months) {
const start = parseIso(startIso);
const out = [];
const ms = STRINGS[this.lang].months_short;
for (let k = 0; k < months; k++) {
const d = new Date(start.getFullYear(), start.getMonth() + k, 1);
const i = Math.round((d - new Date(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000);
if (i >= 0 && i < n) out.push({ i, label: ms[d.getMonth()], anchor: k === 0 ? "start" : "middle" });
}
return out;
}
chCumulative(m, r, w) {
const ps = this.chartPeriods(r).slice().reverse(); // oldest first so current draws on top
const cur = r.periods.find((p) => p.status === "current");
const n = Math.max(...ps.map((p) => p.cumulative.length));
const elapsed = r.summary.elapsed_days - 1;
const series = ps.map((p) => ({
name: p.label, color: p.color, faint: p.faint, values: p.cumulative,
dashFrom: p.status === "current" ? elapsed : undefined, endDot: p.status === "current",
}));
const ticks = this.monthTicks(cur.start, n, m.period_months || 12).filter((_, i, a) => w > 520 || i % 2 === 0);
return lineChart({
w, h: 240, n, series, xLabels: ticks, fmtTick: (v) => this.fmt.num(v, 0, { notation: v >= 10000 ? "compact" : "standard" }),
markers: [{ i: elapsed }],
tip: (i) => {
const d = new Date(parseIso(cur.start).getTime());
d.setDate(d.getDate() + i);
return tipHtml(this.t("day_of", { a: i + 1, b: cur.days }), ps.slice().reverse().map((p) => {
const v = p.cumulative[i];
if (v == null) return null;
const pd = parseIso(p.start); pd.setDate(pd.getDate() + i);
const est = p.status === "current" && i > elapsed;
return [p.color, `${p.label}  ${this.fmt.date(isoDate(pd), { day: "2-digit", month: "2-digit" })}`, `${this.fmt.auto(v)} ${m.unit}`, est ? "est" : ""];
}));
},
});
}
chCost(m, r, w) {
const cur = r.periods.find((p) => p.status === "current");
const n = cur.cost_cumulative.length;
const start = parseIso(cur.start);
const paid = [];
let run = 0, pi = 0;
const pays = cur.payments.slice().sort((a, b) => a.date.localeCompare(b.date));
for (let i = 0; i < n; i++) {
const d = isoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
while (pi < pays.length && pays[pi].date <= d) run += pays[pi++].amount;
paid.push(run);
}
const elapsed = r.summary.elapsed_days - 1;
return lineChart({
w, h: 240, n,
series: [
{ name: this.t("payments_total"), color: "var(--s2)", values: paid, dashFrom: elapsed, step: true },
{ name: this.t("cost"), color: "var(--s1)", values: cur.cost_cumulative, dashFrom: elapsed, endDot: true, area: true },
],
xLabels: this.monthTicks(cur.start, n, m.period_months || 12).filter((_, i) => w > 520 || i % 2 === 0),
fmtTick: (v) => this.fmt.money(v),
markers: [{ i: elapsed }],
tip: (i) => {
const d = isoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
const diff = paid[i] - cur.cost_cumulative[i];
return tipHtml(this.fmt.date(d), [
["var(--s1)", this.t("cost"), this.fmt.money(cur.cost_cumulative[i]), i > elapsed ? "est" : ""],
["var(--s2)", this.t("payments_total"), this.fmt.money(paid[i])],
[null, this.t(diff >= 0 ? "credit" : "due"), this.fmt.money(Math.abs(diff))],
]);
},
});
}
chMonths(m, r, w) {
const ps = this.chartPeriods(r).slice(0, 3).reverse();
const byKey = Object.fromEntries((r.months || []).map((x) => [x.month, x]));
const cur = r.periods.find((p) => p.status === "current");
const months = m.period_months || 12;
const ms = STRINGS[this.lang].months_short;
const cost = this.s.metric === "cost";
const groups = [];
for (let k = 0; k < months; k++) {
const label = ms[(parseIso(cur.start).getMonth() + k) % 12];
const stacks = [], rows = [];
for (const p of ps) {
const sd = parseIso(p.start);
const d = new Date(sd.getFullYear(), sd.getMonth() + k, 1);
const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const x = byKey[key];
if (!x) { stacks.push({ segments: [] }); continue; }
const tot = x.actual + x.estimated;
const a = cost ? (tot ? x.cost * (x.actual / tot) : 0) : x.actual;
const e = cost ? x.cost - a : x.estimated;
stacks.push({ segments: [{ v: a, color: p.color }, { v: e, color: p.color, est: true }] });
rows.push([p.color, `${ms[d.getMonth()]} ${d.getFullYear()}`, cost ? this.fmt.money(a + e) : `${this.fmt.auto(a + e)} ${m.unit}`, e > a ? "est" : ""]);
}
groups.push({ label, stacks, rows });
}
return barChart({
w, h: 240, groups, maxBar: 18,
fmtTick: (v) => (cost ? this.fmt.money(v) : this.fmt.num(v, 0, { notation: v >= 10000 ? "compact" : "standard" })),
tip: (i) => tipHtml(groups[i].label, groups[i].rows.slice().reverse()),
});
}
chDaily(m, r, w) {
const src = r.sources || [];
const days = r.recent || [];
const groups = days.map((d) => {
const known = src.map((id, i) => ({ id, v: d.sources?.[id] || 0, color: SOURCE_COLORS[i % SOURCE_COLORS.length] }));
const ks = known.reduce((a, b) => a + b.v, 0);
const est = d.estimated > 0 && d.actual === 0;
const total = d.actual + d.estimated;
const rest = Math.max(0, total - ks);
const segs = src.length
? [...known.map((k) => ({ v: k.v, color: k.color })), { v: rest, color: est ? "var(--s-rest)" : "var(--s-rest)", est }]
: [{ v: d.actual, color: "var(--s1)" }, { v: d.estimated, color: "var(--s1)", est: true }];
return { label: this.fmt.date(d.date, { day: "2-digit", month: "2-digit" }), stacks: [{ segments: segs }], d, known, rest, est };
});
const every = Math.ceil(groups.length / Math.max(2, Math.floor(w / 64)));
return barChart({
w, h: 220, groups, labelEvery: every, maxBar: 10,
fmtTick: (v) => this.fmt.auto(v),
tip: (i) => {
const g = groups[i];
const total = g.d.actual + g.d.estimated;
const rows = src.length
? [...g.known.filter((k) => k.v > 0).map((k) => [k.color, this.entityName(k.id), `${this.fmt.auto(k.v)} ${m.unit}`]), ["var(--s-rest)", this.t("unmetered"), `${this.fmt.auto(g.rest)} ${m.unit}`, g.est ? "est" : ""]]
: [["var(--s1)", this.t(g.est ? "estimated" : "actual"), `${this.fmt.auto(total)} ${m.unit}`, g.est ? "est" : ""]];
return tipHtml(this.fmt.date(g.d.date, { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }), rows, src.length ? `${this.fmt.auto(total)} ${m.unit}${g.est ? `  ${this.t("estimated")}` : ""}` : "");
},
});
}
chForecast(m, r, w) {
const ms = STRINGS[this.lang].months_short;
const list = r.forecast_months || [];
const groups = list.map((x, i) => {
const [y, mo] = x.month.split("-").map(Number);
return { label: ms[mo - 1], stacks: [{ segments: [{ v: x.consumption, color: "var(--s1)", est: i > 0 }] }], x, y, mo };
});
return barChart({
w, h: 200, groups, maxBar: 22, fmtTick: (v) => this.fmt.num(v, 0, { notation: v >= 10000 ? "compact" : "standard" }),
tip: (i) => {
const g = groups[i];
const price = (r.summary.unit_price || 0) * (m.factor || 1);
return tipHtml(`${ms[g.mo - 1]} ${g.y}`, [["var(--s1)", this.t(i > 0 ? "forecast" : "consumption"), `${this.fmt.auto(g.x.consumption)} ${m.unit}`, i > 0 ? "est" : ""], [null, this.t("cost"), this.fmt.money(g.x.consumption * price)]]);
},
});
}
viewReadings(m) {
const r = this.result(m.id);
const list = (r?.readings || []).slice().reverse();
const parsed = parseBulk(this.s.bulk);
const bulk = this.isAdmin ? `<div class="card section"><div class="card-head"><div class="h2">${esc(this.t("bulk"))}</div></div>
<textarea class="textarea" data-bind="bulk" placeholder="${esc(this.t("bulk_placeholder"))}">${esc(this.s.bulk)}</textarea>
<div class="row wrap-ok" style="justify-content:space-between;margin-top:12px">
<div class="row wrap-ok bulk-info">${this.bulkInfo(parsed)}</div>
<button class="btn primary" data-act="bulk-import" ${parsed.rows.length ? "" : "disabled"}>${esc(this.t("bulk_import", { n: parsed.rows.length }))}</button>
</div></div>` : "";
if (!list.length) {
return `<div class="card empty"><div class="badge" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 28)}</div><div class="ttl">${esc(this.t("need_two"))}</div></div>${bulk}`;
}
const byId = Object.fromEntries((m.readings || []).map((x) => [x.id, x]));
const rows = list.map((x, i) => {
const prev = list[i + 1];
const diff = prev ? x.counter - prev.counter : null;
const days = prev ? (parseIso(x.ts) - parseIso(prev.ts)) / 86400000 : null;
const raw = byId[x.id] || {};
return `<tr>
<td>${this.fmt.date(x.ts)} <span class="muted">${this.fmt.time(x.ts)}</span></td>
<td class="r"><b>${this.fmt.num(x.value, x.value % 1 ? 1 : 0, { maximumFractionDigits: 3 })}</b> ${esc(m.unit)}${raw.old_value != null ? ` <span class="pill">${ico("rotate-ccw", 12)}${esc(this.t("swap"))}</span>` : ""}</td>
<td class="r">${diff == null ? "-" : `${diff < 0 ? "" : "+"}${this.fmt.auto(diff)} ${esc(m.unit)}`}</td>
<td class="r muted">${diff == null || !days ? "-" : `${this.fmt.auto(diff / days)} ${esc(m.unit)}`}</td>
<td class="note">${esc(raw.note || "")}</td>
<td class="act"><div class="row"><button class="ibtn" data-act="edit-reading" data-id="${x.id}" aria-label="${esc(this.t("edit"))}">${ico("pencil", 16)}</button><button class="ibtn" data-act="del-reading" data-id="${x.id}" aria-label="${esc(this.t("delete"))}">${ico("trash-2", 16)}</button></div></td>
</tr>`;
}).join("");
return `${r ? this.warnings(r) : ""}<div class="card"><div class="scroll-x"><table class="table">
<thead><tr><th>${esc(this.t("date"))}</th><th class="r">${esc(this.t("value"))}</th><th class="r">${esc(this.t("since_prev"))}</th><th class="r">${esc(this.t("per_day"))}</th><th>${esc(this.t("note"))}</th><th></th></tr></thead>
<tbody>${rows}</tbody></table></div></div>${bulk}`;
}
bulkInfo(parsed) {
if (!this.s.bulk.trim()) return "";
return `${parsed.rows.length ? `<span class="pill good">${ico("check", 13)}${esc(this.t("bulk_lines", { n: parsed.rows.length }))}</span>` : ""}${parsed.bad.length ? `<span class="pill bad">${ico("x", 13)}${esc(this.t("bulk_errors", { n: parsed.bad.length }))}</span>` : ""}`;
}
newDraft() {
const today = new Date();
const start = `${today.getFullYear()}-01-01`;
return this.toDraft({
name: "", kind: "electricity", unit: "kWh", factor: 1, period_start: start, period_months: 12, payments_per_period: 12, payment_day: 1,
tariffs: [{ valid_from: start, unit_price: 0, base_price_year: 0, monthly_payment: 0 }], sources: [], areas: [], exclude: [],
weighting: "profile", temperature_entity: "", base_share: 0.2, reading_interval: 30, statistics: false, number: "", provider: "",
});
}
toDraft(m) {
if (!m) return null;
const cent = this.billingUnit(m) === "kWh";
const numStr = (v, digits) => (v == null || v === "" ? "" : this.fmt.num(Number(v), 0, { maximumFractionDigits: digits, useGrouping: false }));
return {
...JSON.parse(JSON.stringify(m)),
_calorific: numStr(m.calorific_value ?? (m.kind === "gas" ? 10.5 : ""), 4),
_z: numStr(m.z_number ?? (m.kind === "gas" ? 0.95 : ""), 4),
_baseMode: "year",
tariffs: (m.tariffs || []).map((t) => ({
...t,
_up: numStr(cent ? t.unit_price * 100 : t.unit_price, 4),
_bp: numStr(t.base_price_year, 2),
_mp: numStr(t.monthly_payment, 2),
})),
};
}
draftFactor(d) {
if (d.kind === "gas" && d.unit === "m³") {
const c = parseNum(d._calorific), z = parseNum(d._z);
return c > 0 && z > 0 ? c * z : 1;
}
if (d.kind === "water" && d.unit === "L") return 0.001;
return 1;
}
fromDraft(d) {
const cent = this.billingUnit(d) === "kWh";
const n = (s) => { const v = parseNum(s); return Number.isNaN(v) ? 0 : v; };
return {
id: d.id, name: (d.name || "").trim(), kind: d.kind, unit: d.unit, factor: this.draftFactor(d),
calorific_value: d.kind === "gas" ? n(d._calorific) || null : null,
z_number: d.kind === "gas" ? n(d._z) || null : null,
number: d.number || "", provider: d.provider || "",
period_start: d.period_start, period_months: d.period_months, payments_per_period: d.payments_per_period, payment_day: d.payment_day,
tariffs: d.tariffs.map((t) => ({
id: t.id, valid_from: t.valid_from, note: t.note || "",
unit_price: cent ? n(t._up) / 100 : n(t._up),
base_price_year: d._baseMode === "month" ? n(t._bp) * 12 : n(t._bp),
monthly_payment: n(t._mp),
})),
sources: d.sources, areas: d.areas, exclude: d.exclude || [],
weighting: d.weighting, temperature_entity: d.temperature_entity || "", base_share: d.base_share,
reading_interval: d.reading_interval, statistics: !!d.statistics, color: d.color || "",
};
}
viewSettings(isNew) {
const d = this.s.draft;
if (!d) return "";
const cent = this.billingUnit(d) === "kWh";
const bu = this.billingUnit(d);
const priceSuffix = cent ? `ct/${bu}` : `${this.fmt.currency === "EUR" ? "€" : this.fmt.currency}/${bu}`;
const cur = this.fmt.currency === "EUR" ? "€" : this.fmt.currency;
const seg = (key, options, label) => `<div class="field">${label ? `<span class="lbl">${esc(label)}</span>` : ""}<div class="seg">${options
.map(([v, l, icon]) => `<button class="${String(d[key]) === String(v) ? "sel" : ""}" data-act="set" data-key="${key}" data-value="${esc(v)}">${icon ? ico(icon, 15) : ""}${esc(l)}</button>`).join("")}</div></div>`;
const text = (key, label, opts = {}) => `<label class="field"><span class="lbl">${esc(label)}</span><span class="input ${opts.big ? "big" : ""}"><input data-bind="draft.${key}" value="${esc(d[key] ?? "")}" ${opts.num ? 'inputmode="decimal"' : ""} placeholder="${esc(opts.ph || "")}" autocomplete="off">${opts.suffix ? `<span class="suffix">${esc(opts.suffix)}</span>` : ""}</span></label>`;
const dateBtn = (path, value, label) => `<div class="field"><span class="lbl">${esc(label)}</span><button class="input" data-act="date" data-path="${path}">${ico("clock", 16)}<span>${this.fmt.date(value)}</span></button></div>`;
const stepper = (key, label, min, max, fmt) => `<div class="field"><span class="lbl">${esc(label)}</span><div class="stepper"><button data-act="step" data-key="${key}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="-">${ico("minus", 16)}</button><span class="sv">${esc(fmt ? fmt(d[key]) : d[key])}</span><button data-act="step" data-key="${key}" data-d="1" data-min="${min}" data-max="${max}" aria-label="+">${ico("plus", 16)}</button></div></div>`;
const meterCard = `<section class="card"><div class="h2">${esc(this.t("s_meter"))}</div>
${text("name", this.t("name"), { big: true, ph: this.kindLabel(d.kind) })}
${seg("kind", KINDS.map((k) => [k, this.kindLabel(k), KIND_ICON[k]]), this.t("kind"))}
${(KIND_UNITS[d.kind] || []).length > 1 ? seg("unit", KIND_UNITS[d.kind].map((u) => [u, u]), this.t("unit")) : ""}
${d.kind === "gas" && d.unit === "m³" ? `<div class="fields">${text("_calorific", this.t("calorific"), { num: true, suffix: "kWh/m³" })}${text("_z", this.t("z_number"), { num: true })}</div>` : ""}
<div class="fields">${text("number", this.t("number"))}${text("provider", this.t("provider"))}</div>
</section>`;
const billing = `<section class="card"><div class="h2">${esc(this.t("s_billing"))}</div>
<div class="fields">${dateBtn("draft.period_start", d.period_start, this.t("period_start"))}
${seg("period_months", [[12, "12"], [6, "6"], [3, "3"], [1, "1"]], this.t("period_length"))}</div>
<div class="fields">${stepper("payments_per_period", this.t("payments_n"), 0, 24)}${stepper("payment_day", this.t("payment_day"), 1, 28, (v) => `${v}.`)}</div>
</section>`;
const tariffs = `<section class="card"><div class="row" style="justify-content:space-between"><div class="h2">${esc(this.t("s_tariffs"))}</div>
<div class="seg">${["year", "month"].map((k) => `<button class="${d._baseMode === k ? "sel" : ""}" data-act="basemode" data-mode="${k}">${esc(this.t(k === "year" ? "per_year" : "per_month"))}</button>`).join("")}</div></div>
${d.tariffs.map((t, i) => `<div class="tariff">
<div class="head"><button class="input" style="width:auto;height:36px" data-act="date" data-path="draft.tariffs.${i}.valid_from">${ico("clock", 15)}<span>${esc(this.t("valid_from"))} ${this.fmt.date(t.valid_from)}</span></button>
${d.tariffs.length > 1 ? `<button class="ibtn" data-act="del-tariff" data-i="${i}" aria-label="${esc(this.t("delete"))}">${ico("trash-2", 16)}</button>` : ""}</div>
<div class="fields">
<label class="field"><span class="lbl">${esc(this.t("unit_price"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._up" value="${esc(t._up)}"><span class="suffix">${esc(priceSuffix)}</span></span></label>
<label class="field"><span class="lbl">${esc(this.t("base_price"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._bp" value="${esc(t._bp)}"><span class="suffix">${esc(cur)}/${esc(this.t(d._baseMode === "month" ? "per_month" : "per_year"))}</span></span></label>
<label class="field"><span class="lbl">${esc(this.t("monthly_payment"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._mp" value="${esc(t._mp)}"><span class="suffix">${esc(cur)}</span></span></label>
</div></div>`).join("")}
<div><button class="btn" data-act="add-tariff">${ico("plus", 16)}${esc(this.t("add_tariff"))}</button></div>
</section>`;
const resolved = (this.result(d.id)?.sources || []).filter((id) => !d.sources.includes(id));
const sources = `<section class="card"><div class="h2">${esc(this.t("s_sources"))}</div>
<div class="field"><div class="row" style="justify-content:space-between"><span class="lbl">${esc(this.t("entities"))}</span><button class="btn sm ghost" data-act="pick-sources">${ico("plus", 15)}${esc(this.t("add"))}</button></div>
<div class="chips">${d.sources.map((id) => `<span class="echip">${ico("plug", 15)}<span>${esc(this.entityName(id))}</span><button class="ibtn" data-act="rm-source" data-id="${esc(id)}" aria-label="${esc(this.t("delete"))}">${ico("x", 14)}</button></span>`).join("") || `<span class="lbl">${esc(this.t("none"))}</span>`}</div></div>
<div class="field"><div class="row" style="justify-content:space-between"><span class="lbl">${esc(this.t("areas"))}</span><button class="btn sm ghost" data-act="pick-areas">${ico("plus", 15)}${esc(this.t("add"))}</button></div>
<div class="chips">${d.areas.map((id) => `<span class="echip">${ico("map-pin", 15)}<span>${esc(this._hass.areas?.[id]?.name || id)}</span><button class="ibtn" data-act="rm-area" data-id="${esc(id)}" aria-label="${esc(this.t("delete"))}">${ico("x", 14)}</button></span>`).join("") || `<span class="lbl">${esc(this.t("none"))}</span>`}</div></div>
${d.areas.length && (resolved.length || (d.exclude || []).length) ? `<div class="field"><span class="lbl">${esc(this.t("from_areas"))}</span><div class="chips">
${[...resolved, ...(d.exclude || [])].map((id) => { const off = (d.exclude || []).includes(id); return `<span class="echip ${off ? "off" : ""}">${ico("plug", 15)}<span>${esc(this.entityName(id))}</span><button class="ibtn" data-act="toggle-exclude" data-id="${esc(id)}" aria-label="${esc(this.t(off ? "add" : "delete"))}">${ico(off ? "plus" : "x", 14)}</button></span>`; }).join("")}</div></div>` : ""}
</section>`;
const dist = `<section class="card"><div class="h2">${esc(this.t("s_distribution"))}</div>
${seg("weighting", [["profile", this.t("w_profile"), "leaf"], ["even", this.t("w_even"), "layers"], ["degree_days", this.t("w_degree_days"), "thermometer"]], "")}
${d.weighting === "degree_days" ? `<div class="fields"><div class="field"><span class="lbl">${esc(this.t("temperature"))}</span><button class="input" data-act="pick-temp">${ico("thermometer", 16)}<span>${esc(d.temperature_entity ? this.entityName(d.temperature_entity) : this.t("choose"))}</span></button></div>
${stepper("base_share", this.t("base_share"), 0, 0.9, (v) => this.fmt.pct(v, false))}</div>` : ""}
</section>`;
const more = `<section class="card"><div class="h2">${esc(this.t("s_more"))}</div>
${stepper("reading_interval", this.t("reminder"), 0, 365, (v) => (Number(v) ? this.t("every_n_days", { n: v }) : this.t("off")))}
<div class="toggle-row"><div><div style="font-weight:600">${esc(this.t("statistics"))}</div><div class="lbl">${esc(this.t("statistics_sub"))}</div></div>
<button class="switch ${d.statistics ? "on" : ""}" role="switch" aria-checked="${!!d.statistics}" data-act="toggle" data-key="statistics"></button></div>
${isNew ? "" : `<div><button class="btn danger" data-act="del-meter">${ico("trash-2", 16)}${esc(this.t("delete_meter"))}</button></div>`}
</section>`;
const bar = this.s.dirty || isNew ? `<div class="savebar"><span>${esc(isNew ? this.t("new_meter") : d.name)}</span><div class="row" style="gap:8px">
<button class="btn" data-act="discard">${esc(this.t(isNew ? "cancel" : "discard"))}</button>
<button class="btn primary" data-act="save-meter" ${(d.name || "").trim() ? "" : "disabled"}>${ico("check", 16)}${esc(this.t("save"))}</button></div></div>` : "";
return `<div class="settings">${meterCard}${tariffs}${billing}${sources}${dist}${more}</div>${bar}`;
}
renderLayer() {
const layer = this.q(".layer");
if (!layer) return;
const dlg = this.s.dialog;
let html = "";
if (dlg?.type === "reading") html += this.dlgReading(dlg);
if (dlg?.type === "confirm") html += `<div class="scrim" data-act="close-dialog"><div class="dialog" role="dialog" aria-modal="true">
<div class="ttl">${esc(dlg.text)}</div>
<div class="actions"><button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn danger" data-act="confirm">${ico("trash-2", 16)}${esc(this.t("delete"))}</button></div></div></div>`;
if (dlg?.type === "picker") html += this.dlgPicker(dlg);
if (this.s.pop) html += this.popDate(this.s.pop);
if (this.s.toast) html += `<div class="toast ${this.s.toast.bad ? "bad" : ""}">${ico(this.s.toast.bad ? "x" : "check", 16)}${esc(this.s.toast.text)}</div>`;
layer.innerHTML = html;
const focus = layer.querySelector("[autofocus]");
if (focus && !this._focused) { focus.focus(); this._focused = true; }
}
dlgReading(dlg) {
const m = this.meter(dlg.meterId);
if (!m) return "";
const r = this.result(m.id);
const list = (r?.readings || []).filter((x) => x.id !== dlg.r.id);
const ts = `${dlg.r.date}T${dlg.r.time || "12:00"}`;
const prev = list.filter((x) => x.ts <= ts).pop();
const v = parseNum(dlg.r.value);
const lower = prev && !dlg.r.swap && !Number.isNaN(v) && v < prev.value;
return `<div class="scrim" data-act="close-dialog"><div class="dialog" role="dialog" aria-modal="true">
<div class="dh"><div class="badge sm" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 17)}</div><div class="grow"><div class="ttl">${esc(m.name)}</div></div><button class="ibtn" data-act="close-dialog" aria-label="${esc(this.t("cancel"))}">${ico("x", 18)}</button></div>
${prev ? `<div class="ref"><span class="lbl">${esc(this.t("last_reading"))} ${this.fmt.date(prev.ts)}</span><span class="num" style="font-weight:600">${this.fmt.num(prev.value, prev.value % 1 ? 1 : 0, { maximumFractionDigits: 3 })} ${esc(m.unit)}</span></div>` : ""}
${dlg.r.swap ? `<label class="field"><span class="lbl">${esc(this.t("old_value"))}</span><span class="input"><input inputmode="decimal" data-bind="dialog.r.old_value" value="${esc(dlg.r.old_value)}"><span class="suffix">${esc(m.unit)}</span></span></label>` : ""}
<label class="field"><span class="lbl">${esc(this.t(dlg.r.swap ? "new_value" : "value"))}</span><span class="input big ${lower ? "invalid" : ""}"><input inputmode="decimal" data-bind="dialog.r.value" value="${esc(dlg.r.value)}" autofocus autocomplete="off"><span class="suffix">${esc(m.unit)}</span></span></label>
<div class="row wrap-ok delta-row">${this.readingDelta(m, prev, v, dlg.r.date, lower)}</div>
<div class="fields"><div class="field"><span class="lbl">${esc(this.t("date"))}</span><button class="input" data-act="date" data-path="dialog.r.date">${ico("clock", 16)}<span>${this.fmt.date(dlg.r.date)}</span></button></div>
<label class="field"><span class="lbl">${esc(this.t("time"))}</span><span class="input"><input inputmode="numeric" data-bind="dialog.r.time" value="${esc(dlg.r.time)}" placeholder="12:00"></span></label></div>
<label class="field"><span class="lbl">${esc(this.t("note"))}</span><span class="input"><input data-bind="dialog.r.note" value="${esc(dlg.r.note)}"></span></label>
<div class="toggle-row"><span style="font-weight:600">${esc(this.t("swap"))}</span><button class="switch ${dlg.r.swap ? "on" : ""}" role="switch" aria-checked="${!!dlg.r.swap}" data-act="toggle-swap"></button></div>
<div class="actions">${dlg.r.id ? `<button class="btn danger" style="margin-right:auto" data-act="del-reading" data-id="${dlg.r.id}">${ico("trash-2", 16)}${esc(this.t("delete"))}</button>` : ""}
<button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn primary" data-act="save-reading" ${Number.isNaN(v) ? "disabled" : ""}>${ico("check", 16)}${esc(this.t("save"))}</button></div>
</div></div>`;
}
readingDelta(m, prev, v, date, lower) {
if (lower) return `<span class="pill bad">${ico("bell", 13)}${esc(this.t("lower_than_prev"))}</span>`;
if (!prev || Number.isNaN(v)) return "";
const diff = v - prev.value;
const days = Math.max(1, daysBetween(parseIso(prev.ts), parseIso(date)));
return `<span class="pill">+${this.fmt.auto(diff)} ${esc(m.unit)}</span><span class="pill">${this.fmt.auto(diff / days)} ${esc(m.unit)} ${esc(this.t("per_day"))}</span>`;
}
dlgPicker(dlg) {
const q = (dlg.search || "").toLowerCase();
const items = dlg.items.filter((x) => !q || `${x.label} ${x.sub || ""} ${x.id}`.toLowerCase().includes(q));
return `<div class="scrim" data-act="close-dialog"><div class="dialog wide" role="dialog" aria-modal="true">
<div class="dh"><div class="grow ttl">${esc(dlg.title)}</div><button class="ibtn" data-act="close-dialog" aria-label="${esc(this.t("cancel"))}">${ico("x", 18)}</button></div>
<span class="input">${ico("search", 16)}<input data-bind="dialog.search" value="${esc(dlg.search || "")}" placeholder="${esc(this.t("search"))}" autofocus autocomplete="off"></span>
<div class="list">${items.map((x) => `<button data-act="pick" data-id="${esc(x.id)}">${dlg.multi ? `<span class="check ${dlg.selected.has(x.id) ? "on" : ""}">${ico("check", 14)}</span>` : ico(x.icon || "plug", 18)}
<span class="grow"><div style="font-weight:500">${esc(x.label)}</div>${x.sub ? `<div class="lbl">${esc(x.sub)}</div>` : ""}</span>${x.right ? `<span class="lbl num">${esc(x.right)}</span>` : ""}</button>`).join("") || `<div class="empty muted" style="padding:32px">${esc(this.t("nothing_found"))}</div>`}</div>
${dlg.multi ? `<div class="actions"><button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn primary" data-act="pick-done">${ico("check", 16)}${esc(this.t("save"))}</button></div>` : ""}
</div></div>`;
}
popDate(pop) {
const sel = this.getPath(pop.path);
const month = pop.month;
const first = new Date(month.getFullYear(), month.getMonth(), 1);
const offset = (first.getDay() + 6) % 7;
const today = isoDate(new Date());
const cells = [];
for (let i = 0; i < 42; i++) {
const d = new Date(first.getFullYear(), first.getMonth(), 1 - offset + i);
const iso = isoDate(d);
cells.push(`<button class="${d.getMonth() !== month.getMonth() ? "out" : ""} ${iso === today ? "today" : ""} ${iso === sel ? "sel" : ""}" data-act="pick-date" data-date="${iso}">${d.getDate()}</button>`);
}
const title = new Intl.DateTimeFormat(this.fmt.lang, { month: "long", year: "numeric" }).format(month);
return `<div class="scrim" style="background:transparent" data-act="close-pop"></div><div class="pop" style="left:${pop.x}px;top:${pop.y}px">
<div class="cal-head"><button class="ibtn" data-act="cal-nav" data-d="-1" aria-label="-">${ico("chevron-right", 18, "rot180")}</button>
<span style="font-weight:600">${esc(title)}</span>
<button class="ibtn" data-act="cal-nav" data-d="1" aria-label="+">${ico("chevron-right", 18)}</button></div>
<div class="cal">${STRINGS[this.lang].weekdays_short.map((w) => `<span class="wd">${w}</span>`).join("")}${cells.join("")}</div>
<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" data-act="pick-date" data-date="${today}">${esc(this.t("today"))}</button></div>
</div>`;
}
getPath(path) {
const [root, ...rest] = path.split(".");
let o = root === "draft" ? this.s.draft : root === "dialog" ? this.s.dialog : this.s;
for (const k of rest) o = o?.[k];
return o;
}
setPath(path, value) {
const [root, ...rest] = path.split(".");
if (root === "bulk") { this.s.bulk = value; return; }
let o = root === "draft" ? this.s.draft : root === "dialog" ? this.s.dialog : this.s;
for (const k of rest.slice(0, -1)) o = o[k];
o[rest[rest.length - 1]] = value;
}
_onInput(e) {
const el = e.target.closest?.("[data-bind]");
if (!el) return;
const path = el.dataset.bind;
this.setPath(path, el.value);
if (path.startsWith("draft.")) {
if (!this.s.dirty) { this.s.dirty = true; this.renderSavebar(); }
if (path === "draft.name") this.q('[data-act="save-meter"]')?.toggleAttribute("disabled", !el.value.trim());
} else if (path === "bulk") {
const parsed = parseBulk(this.s.bulk);
const info = this.q(".bulk-info"); if (info) info.innerHTML = this.bulkInfo(parsed);
const btn = this.q('[data-act="bulk-import"]');
if (btn) { btn.toggleAttribute("disabled", !parsed.rows.length); btn.textContent = this.t("bulk_import", { n: parsed.rows.length }); }
} else if (path.startsWith("dialog.r.")) {
const dlg = this.s.dialog, m = this.meter(dlg.meterId);
const list = (this.result(m.id)?.readings || []).filter((x) => x.id !== dlg.r.id);
const prev = list.filter((x) => x.ts <= `${dlg.r.date}T${dlg.r.time || "12:00"}`).pop();
const v = parseNum(dlg.r.value);
const lower = prev && !dlg.r.swap && !Number.isNaN(v) && v < prev.value;
const row = this.q(".layer .delta-row"); if (row) row.innerHTML = this.readingDelta(m, prev, v, dlg.r.date, lower);
this.q(".layer .input.big")?.classList.toggle("invalid", !!lower);
this.q('.layer [data-act="save-reading"]')?.toggleAttribute("disabled", Number.isNaN(v));
} else if (path === "dialog.search") {
const pos = el.selectionStart;
this.renderLayer();
const inp = this.q('.layer [data-bind="dialog.search"]');
if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
}
}
renderSavebar() {
const main = this.q("main");
if (this.s.tab === "settings" || this.s.view === "new") {
const y = window.scrollY;
const active = this.shadowRoot.activeElement;
const bind = active?.dataset?.bind, pos = active?.selectionStart;
main.innerHTML = this.s.view === "new" ? this.viewSettings(true) : this.viewMeter();
if (bind) { const el = this.q(`[data-bind="${bind}"]`); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {  } } }
window.scrollTo(0, y);
}
}
rerenderDraft() {
this.s.dirty = true;
this.renderSavebar();
}
_onKey(e) {
if (e.key === "Escape") {
if (this.s.pop) { this.s.pop = null; this.renderLayer(); }
else if (this.s.dialog) { this.closeDialog(); }
}
if (e.key === "Enter" && this.s.dialog?.type === "reading" && e.target.matches?.("input")) this.saveReading();
if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("article[data-act]")) { e.preventDefault(); this.go(e.target.dataset.view); }
}
closeDialog() { this.s.dialog = null; this._focused = false; this.renderLayer(); }
async _onClick(e) {
const el = e.target.closest("[data-act]");
if (!el) return;
const act = el.dataset.act;
if ((act === "close-dialog" || act === "close-pop") && e.target.closest(".dialog, .pop") && el.classList.contains("scrim")) return;
e.stopPropagation();
const d = this.s.draft;
switch (act) {
case "go": return this.go(el.dataset.view);
case "tab": return this.go(this.s.view, el.dataset.tab);
case "metric": this.s.metric = el.dataset.metric; return this.render();
case "read": return this.openReading(el.dataset.id);
case "edit-reading": {
const m = this.meter(this.s.view);
const raw = (m.readings || []).find((x) => x.id === el.dataset.id);
if (raw) this.openReading(m.id, raw);
return;
}
case "close-dialog": return this.closeDialog();
case "close-pop": this.s.pop = null; return this.renderLayer();
case "toggle-swap": this.s.dialog.r.swap = !this.s.dialog.r.swap; return this.renderLayer();
case "save-reading": return this.saveReading();
case "del-reading": {
const meterId = this.s.dialog?.meterId || this.s.view;
this.s.dialog = { type: "confirm", text: this.t("delete_reading_q"), run: async () => {
await this.ws({ type: "hearth_energy/reading/delete", meter_id: meterId, reading_id: el.dataset.id });
this.toast(this.t("reading_deleted"));
} };
return this.renderLayer();
}
case "confirm": {
const run = this.s.dialog.run;
this.closeDialog();
try { await run(); } catch (err) {  }
return;
}
case "bulk-import": {
const rows = parseBulk(this.s.bulk).rows;
if (!rows.length) return;
const res = await this.ws({ type: "hearth_energy/readings/import", meter_id: this.s.view, readings: rows });
this.s.bulk = "";
this.toast(this.t("imported", { n: res.count }));
return this.render();
}
case "date": {
const rect = el.getBoundingClientRect();
const val = this.getPath(el.dataset.path) || isoDate(new Date());
const x = clamp(rect.left, 8, window.innerWidth - 300);
const y = rect.bottom + 360 > window.innerHeight ? Math.max(8, rect.top - 366) : rect.bottom + 6;
this.s.pop = { path: el.dataset.path, month: parseIso(val), x, y };
return this.renderLayer();
}
case "cal-nav": {
const mo = this.s.pop.month;
this.s.pop.month = new Date(mo.getFullYear(), mo.getMonth() + Number(el.dataset.d), 1);
return this.renderLayer();
}
case "pick-date": {
const path = this.s.pop.path;
this.setPath(path, el.dataset.date);
this.s.pop = null;
if (path.startsWith("draft.")) this.rerenderDraft();
return this.renderLayer();
}
case "set": {
const key = el.dataset.key;
let v = el.dataset.value;
if (["period_months"].includes(key)) v = Number(v);
d[key] = v;
if (key === "kind") {
d.unit = KIND_UNITS[v][0];
if ((v === "gas" || v === "heat") && d.weighting === "profile" && d.temperature_entity) d.weighting = "degree_days";
if (v === "gas") { d._calorific ||= this.fmt.num(10.5, 1); d._z ||= this.fmt.num(0.95, 2); }
}
return this.rerenderDraft();
}
case "step": {
const key = el.dataset.key;
const step = key === "base_share" ? 0.05 : key === "reading_interval" ? 7 : 1;
let v = Number(d[key] || 0) + Number(el.dataset.d) * step;
v = clamp(Math.round(v * 100) / 100, Number(el.dataset.min), Number(el.dataset.max));
d[key] = v;
return this.rerenderDraft();
}
case "toggle": d[el.dataset.key] = !d[el.dataset.key]; return this.rerenderDraft();
case "basemode": {
const mode = el.dataset.mode;
if (mode !== d._baseMode) {
for (const t of d.tariffs) {
const v = parseNum(t._bp);
if (!Number.isNaN(v)) t._bp = this.fmt.num(mode === "month" ? v / 12 : v * 12, 2, { useGrouping: false });
}
d._baseMode = mode;
}
return this.rerenderDraft();
}
case "add-tariff": {
const last = d.tariffs[d.tariffs.length - 1] || {};
d.tariffs.push({ valid_from: isoDate(new Date()), _up: last._up || "", _bp: last._bp || "", _mp: last._mp || "" });
return this.rerenderDraft();
}
case "del-tariff": d.tariffs.splice(Number(el.dataset.i), 1); return this.rerenderDraft();
case "rm-source": d.sources = d.sources.filter((x) => x !== el.dataset.id); return this.rerenderDraft();
case "rm-area": d.areas = d.areas.filter((x) => x !== el.dataset.id); return this.rerenderDraft();
case "toggle-exclude": {
d.exclude ||= [];
d.exclude = d.exclude.includes(el.dataset.id) ? d.exclude.filter((x) => x !== el.dataset.id) : [...d.exclude, el.dataset.id];
return this.rerenderDraft();
}
case "pick-sources": return this.openPicker("sources");
case "pick-areas": return this.openPicker("areas");
case "pick-temp": return this.openPicker("temp");
case "pick": {
const dlg = this.s.dialog;
if (dlg.multi) {
dlg.selected.has(el.dataset.id) ? dlg.selected.delete(el.dataset.id) : dlg.selected.add(el.dataset.id);
return this.renderLayer();
}
dlg.done([el.dataset.id]);
this.closeDialog();
return this.rerenderDraft();
}
case "pick-done": {
const dlg = this.s.dialog;
dlg.done([...dlg.selected]);
this.closeDialog();
return this.rerenderDraft();
}
case "discard":
if (this.s.view === "new") return this.go("all");
return this.go(this.s.view, "settings");
case "save-meter": return this.saveMeter();
case "del-meter": {
const m = this.meter(this.s.view);
this.s.dialog = { type: "confirm", text: this.t("delete_meter_q", { name: m.name }), run: async () => {
await this.ws({ type: "hearth_energy/meter/delete", meter_id: m.id });
this.toast(this.t("deleted"));
this.go("all");
} };
return this.renderLayer();
}
default:
}
}
openReading(meterId, raw) {
const now = new Date();
const ts = raw ? parseIso(raw.ts) : now;
const num = (v) => (v == null || v === "" ? "" : this.fmt.num(v, 0, { maximumFractionDigits: 3, useGrouping: false }));
this.s.dialog = {
type: "reading", meterId,
r: { id: raw?.id, date: isoDate(ts), time: `${pad(ts.getHours())}:${pad(ts.getMinutes())}`, value: num(raw?.value), old_value: num(raw?.old_value), swap: raw?.old_value != null, note: raw?.note || "" },
};
this._focused = false;
this.renderLayer();
}
async saveReading() {
const dlg = this.s.dialog;
if (!dlg || dlg.type !== "reading") return;
const value = parseNum(dlg.r.value);
if (Number.isNaN(value)) return;
const tm = (dlg.r.time || "12:00").match(/^(\d{1,2})[:.]?(\d{2})?$/);
const time = tm ? `${pad(clamp(Number(tm[1]), 0, 23))}:${pad(clamp(Number(tm[2] || 0), 0, 59))}` : "12:00";
const reading = { ts: `${dlg.r.date}T${time}`, value, note: dlg.r.note || "" };
if (dlg.r.id) reading.id = dlg.r.id;
if (dlg.r.swap) {
const old = parseNum(dlg.r.old_value);
if (!Number.isNaN(old)) reading.old_value = old;
}
try {
await this.ws({ type: "hearth_energy/reading/save", meter_id: dlg.meterId, reading });
this.closeDialog();
this.toast(this.t("reading_saved"));
} catch (err) {  }
}
async saveMeter() {
const payload = this.fromDraft(this.s.draft);
if (!payload.name) return;
try {
const res = await this.ws({ type: "hearth_energy/meter/save", meter: payload });
this.toast(this.t("saved"));
this.s.dirty = false;
this.go(res.meter_id, payload.id ? "settings" : "overview");
} catch (err) {  }
}
openPicker(kind) {
const d = this.s.draft;
const hass = this._hass;
if (kind === "areas") {
const areas = Object.values(hass.areas || {}).sort((a, b) => a.name.localeCompare(b.name));
this.s.dialog = {
type: "picker", title: this.t("areas"), multi: true, selected: new Set(d.areas),
items: areas.map((a) => ({ id: a.area_id, label: a.name, icon: "map-pin" })),
done: (ids) => { d.areas = ids; },
};
} else if (kind === "sources") {
const cls = UNIT_CLASS[d.unit];
const allowed = DEVICE_CLASS_FOR[cls] || [];
const items = Object.values(hass.states)
.filter((s) => s.entity_id.startsWith("sensor.") && allowed.includes(s.attributes.device_class) && ["total", "total_increasing"].includes(s.attributes.state_class))
.map((s) => ({ id: s.entity_id, label: s.attributes.friendly_name || s.entity_id, sub: [this.areaOf(s.entity_id), s.entity_id].filter(Boolean).join("  "), right: `${s.state} ${s.attributes.unit_of_measurement || ""}`, icon: "plug" }))
.sort((a, b) => a.label.localeCompare(b.label));
this.s.dialog = { type: "picker", title: this.t("entities"), multi: true, selected: new Set(d.sources), items, done: (ids) => { d.sources = ids; } };
} else {
const items = Object.values(hass.states)
.filter((s) => s.entity_id.startsWith("sensor.") && s.attributes.device_class === "temperature" && s.attributes.state_class === "measurement")
.map((s) => ({ id: s.entity_id, label: s.attributes.friendly_name || s.entity_id, sub: [this.areaOf(s.entity_id), s.entity_id].filter(Boolean).join("  "), right: `${s.state} ${s.attributes.unit_of_measurement || ""}`, icon: "thermometer" }))
.sort((a, b) => a.label.localeCompare(b.label));
this.s.dialog = { type: "picker", title: this.t("temperature"), multi: false, items, done: ([id]) => { d.temperature_entity = id; } };
}
this._focused = false;
this.renderLayer();
}
}
if (!customElements.get("hearth-energy-panel")) customElements.define("hearth-energy-panel", HearthEnergyPanel);
})();
