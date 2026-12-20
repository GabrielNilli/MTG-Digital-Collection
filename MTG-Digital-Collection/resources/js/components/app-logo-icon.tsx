import type { SVGAttributes } from "react";

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1200 1200"
            role="img"
            aria-labelledby="title desc"
        >
            <title id="title">MTG Digital Collection</title>
            <desc id="desc">
                Fantasy-inspired collection emblem with a gold shield, fanned
                cards, a red magical sigil and gold lettering.
            </desc>
            <defs>
                <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#fff0a8" />
                    <stop offset=".22" stop-color="#d99a32" />
                    <stop offset=".48" stop-color="#fff0a0" />
                    <stop offset=".72" stop-color="#a85d13" />
                    <stop offset="1" stop-color="#f8d46b" />
                </linearGradient>
                <linearGradient id="goldText" x1="0" y1="0" x2="0.15" y2="1">
                    <stop offset="0" stop-color="#fff5c5" />
                    <stop offset=".36" stop-color="#efbd50" />
                    <stop offset=".72" stop-color="#c77b1c" />
                    <stop offset="1" stop-color="#fff0a1" />
                </linearGradient>
                <linearGradient id="red" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#ff7040" />
                    <stop offset=".55" stop-color="#e32312" />
                    <stop offset="1" stop-color="#8f0908" />
                </linearGradient>
                <radialGradient id="field">
                    <stop offset="0" stop-color="#332018" />
                    <stop offset=".72" stop-color="#17110f" />
                    <stop offset="1" stop-color="#080808" />
                </radialGradient>
                <filter
                    id="shadow"
                    x="-30%"
                    y="-30%"
                    width="160%"
                    height="160%"
                >
                    <feGaussianBlur stdDeviation="13" />
                </filter>
                <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="15" />
                </filter>
            </defs>

            <ellipse
                cx="600"
                cy="610"
                rx="480"
                ry="470"
                fill="#b63a12"
                opacity=".18"
                filter="url(#glow)"
            />
            <g
                fill="#100e0d"
                stroke="#a96c25"
                stroke-width="9"
                stroke-linejoin="round"
            >
                <g transform="rotate(-27 600 570)">
                    <rect x="185" y="185" width="370" height="620" rx="28" />
                    <rect
                        x="205"
                        y="205"
                        width="330"
                        height="580"
                        rx="18"
                        fill="none"
                        stroke="#d8a34b"
                        stroke-width="4"
                    />
                </g>
                <g transform="rotate(-13 600 570)">
                    <rect x="250" y="150" width="370" height="650" rx="28" />
                    <rect
                        x="270"
                        y="170"
                        width="330"
                        height="610"
                        rx="18"
                        fill="none"
                        stroke="#d8a34b"
                        stroke-width="4"
                    />
                </g>
                <g transform="rotate(13 600 570)">
                    <rect x="580" y="150" width="370" height="650" rx="28" />
                    <rect
                        x="600"
                        y="170"
                        width="330"
                        height="610"
                        rx="18"
                        fill="none"
                        stroke="#d8a34b"
                        stroke-width="4"
                    />
                </g>
                <g transform="rotate(27 600 570)">
                    <rect x="645" y="185" width="370" height="620" rx="28" />
                    <rect
                        x="665"
                        y="205"
                        width="330"
                        height="580"
                        rx="18"
                        fill="none"
                        stroke="#d8a34b"
                        stroke-width="4"
                    />
                </g>
            </g>

            <path
                d="M600 105 L950 145 Q1000 152 1005 205 L1045 760 Q1050 835 985 880 L600 1090 L215 880 Q150 835 155 760 L195 205 Q200 152 250 145 Z"
                fill="#000"
                opacity=".75"
                filter="url(#shadow)"
            />
            <path
                d="M600 95 L950 135 Q995 142 1000 195 L1040 745 Q1047 820 980 865 L600 1075 L220 865 Q153 820 160 745 L200 195 Q205 142 250 135 Z"
                fill="url(#field)"
                stroke="url(#gold)"
                stroke-width="17"
                stroke-linejoin="round"
            />
            <path
                d="M600 125 L935 163 Q970 168 974 210 L1012 738 Q1018 795 963 832 L600 1035 L237 832 Q182 795 188 738 L226 210 Q230 168 265 163 Z"
                fill="none"
                stroke="#8f571d"
                stroke-width="5"
                stroke-linejoin="round"
            />
            <path
                d="M600 155 L910 190 Q942 194 945 230 L978 720 Q982 765 940 795 L600 985 L260 795 Q218 765 222 720 L255 230 Q258 194 290 190 Z"
                fill="none"
                stroke="#3c2b19"
                stroke-width="3"
            />

            <path
                d="M600 130 L623 305 L680 205 L666 335 L733 270 L690 390 L600 485 L510 390 L467 270 L534 335 L520 205 L577 305 Z"
                fill="#ff3a18"
                opacity=".28"
                filter="url(#glow)"
            />
            <path
                d="M600 150 L620 320 L665 225 L657 355 L710 300 L675 405 L600 475 L525 405 L490 300 L543 355 L535 225 L580 320 Z"
                fill="url(#red)"
                stroke="#ff9a42"
                stroke-width="5"
                stroke-linejoin="round"
            />
            <path
                d="M600 180 L610 337 L600 395 L590 337 Z"
                fill="#ffd27b"
                opacity=".75"
            />

            <text
                x="600"
                y="680"
                text-anchor="middle"
                font-family="Georgia, 'Times New Roman', serif"
                font-size="238"
                font-weight="bold"
                letter-spacing="-13"
                fill="#6b350d"
                stroke="#2b1608"
                stroke-width="12"
                paint-order="stroke"
            >
                MTG
            </text>
            <text
                x="600"
                y="665"
                text-anchor="middle"
                font-family="Georgia, 'Times New Roman', serif"
                font-size="238"
                font-weight="bold"
                letter-spacing="-13"
                fill="url(#goldText)"
                stroke="#fff0a0"
                stroke-width="2"
                paint-order="stroke"
            >
                MTG
            </text>

            <path
                d="M235 730 H420 M780 730 H965"
                stroke="#bd1e12"
                stroke-width="10"
            />
            <path
                d="M235 740 H420 M780 740 H965"
                stroke="#f1a13b"
                stroke-width="2"
            />
            <text
                x="600"
                y="815"
                text-anchor="middle"
                font-family="Georgia, 'Times New Roman', serif"
                font-size="76"
                font-weight="bold"
                letter-spacing="10"
                fill="#fff0d2"
            >
                DIGITAL
            </text>
            <text
                x="600"
                y="905"
                text-anchor="middle"
                font-family="Georgia, 'Times New Roman', serif"
                font-size="75"
                font-weight="bold"
                letter-spacing="4"
                fill="#fff0d2"
            >
                COLLECTION
            </text>

            <path
                d="M310 955 Q600 1015 890 955 L600 1040 Z"
                fill="url(#red)"
                stroke="#d58a32"
                stroke-width="5"
            />
            <path
                d="M390 965 Q600 1000 810 965"
                fill="none"
                stroke="#ffcf6a"
                stroke-width="3"
                opacity=".8"
            />
        </svg>
    );
}
