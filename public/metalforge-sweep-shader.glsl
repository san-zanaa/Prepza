uniform vec2 uResolution;
uniform float uTime;

const float radius = 40.0;
const float spread = 1.0;
const float wobble = 0.045;
const float scrimAmt = 0.5;
const float intensity = 1.0;
const float shadowAmt = 0.1;
const vec2 card = vec2(0.86, 0.52);
const vec2 light = vec2(0.3, 1.0);
const vec4 bgColor = vec4(0.078431, 0.019608, 0.094118, 1.0);
const vec4 coreColor = vec4(1.0, 0.878431, 0.988235, 1.0);
const vec4 midColor = vec4(0.94902, 0.239216, 0.858824, 1.0);
const vec4 outerColor = vec4(0.341176, 0.05098, 0.458824, 1.0);
const vec4 baseColor = vec4(0.023529, 0.011765, 0.031373, 1.0);
const vec4 lobeColor = vec4(0.619608, 0.101961, 0.741176, 1.0);
const vec4 shadowColor = vec4(0.941176, 0.196078, 0.745098, 1.0);
const float filter = 0.0;
const float fAmount = 0.5;
const float fScale = 5.0;
const float fBlur = 8.0;
const float fFade = 0.45;
const float fSoft = 0.5;
const float fAngle = 0.0;
const float fGrain = 16.0;
const float fBrightness = 0.0;
const float fContrast = 1.0;
const float fSaturation = 1.0;
const float fRound = 0.45;
const float fBevel = 0.3;
const float fInset = 0.08;

const float MFS_K = 2.104;

const float MFS_OFF = 34.0;
const float MFS_BLUR = 70.0;
const float MFS_SPREAD = -24.0;

const float MFS_ALPHA = 0.55;

float mfs_sd_round_box(vec2 p, vec2 ext, float r) {
    vec2 q = abs(p) - ext + vec2(r);
    return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

vec3 mfs_card_shadow(vec3 dst, vec2 q, vec2 ext, float r, float gs,
                       vec2 ldir, float amt, float inten, vec3 tint) {
    float spread = MFS_SPREAD * gs;
    vec2 sext = max(ext + vec2(spread), vec2(0.0));
    float sr = clamp(r + spread, 0.0, min(sext.x, sext.y));
    vec2 off = ldir * MFS_OFF * gs;
    float sigma = max(MFS_BLUR * gs * 0.5, 0.0001);
    float d = mfs_sd_round_box(q - off, sext, sr);
    float cov = 1.0 - smoothstep(-MFS_K * sigma, MFS_K * sigma, d);
    return mix(dst, tint, clamp(cov * MFS_ALPHA * amt * inten, 0.0, 1.0));
}

const float G_REF_X = 160.0;
const float G_REF_Y = 210.0;

const vec3 G_CANVAS = vec3(0.02745098, 0.02745098, 0.04313725);

const float G_WOBBLE_FR = 2.3;
const vec2 G_WOBBLE_OFF = vec2(4.7, 2.3);

const vec2 G_RR = vec2(0.68, 0.74);
const float G_R_A0 = 0.02;
const float G_R_A1 = 0.42;
const float G_R_B0 = 0.34;
const float G_R_B1 = 0.80;
const float G_R_C0 = 0.72;
const float G_R_C1 = 1.30;

const vec2 G_LOBE_C = vec2(0.88, 0.64);
const vec2 G_LOBE_RR = vec2(0.34, 0.44);
const float G_LOBE_E0 = 0.20;
const float G_LOBE_E1 = 1.00;
const float G_LOBE_A = 0.55;

const float G_TOP_AMT = 0.35;
const float G_TOP_END = 0.52;

const float G_SCRIM_H = 184.8;
const float G_SCRIM_END = 0.88;

const float G_DITHER_FR = 0.71;
const float G_DITHER_AMP = 0.04;

vec2 g_card_frame(vec2 res) {
    return res;
}

float g_sd_round_box(vec2 p, vec2 ext, float r) {
    vec2 q = abs(p) - ext + vec2(r);
    return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

vec3 g_over(vec3 dst, vec3 src, float a) {
    return mix(dst, src, clamp(a, 0.0, 1.0));
}

float g_hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float g_noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(g_hash(i), g_hash(i + vec2(1.0, 0.0)), u.x),
               mix(g_hash(i + vec2(0.0, 1.0)), g_hash(i + vec2(1.0, 1.0)), u.x),
               u.y);
}

vec2 g_wobble(vec2 uv, float amp, float fr) {
    float a = g_noise(uv * fr) - 0.5;
    float b = g_noise(uv * fr + G_WOBBLE_OFF) - 0.5;
    return uv + amp * vec2(a, b);
}

vec3 mfSrc(vec2 cuv) {
    vec3 bg = vec3(bgColor.rgb);
    float inten = max(0.0, intensity);

    vec2 p = g_wobble(cuv, wobble, G_WOBBLE_FR);

    vec2 rr = max(G_RR * spread, vec2(0.0001));
    float rd = length((p - light) / rr);
    vec3 col = mix(vec3(coreColor.rgb), vec3(midColor.rgb), smoothstep(G_R_A0, G_R_A1, rd));
    col = mix(col, vec3(outerColor.rgb), smoothstep(G_R_B0, G_R_B1, rd));
    col = mix(col, vec3(baseColor.rgb), smoothstep(G_R_C0, G_R_C1, rd));

    float rl = length((p - G_LOBE_C) / G_LOBE_RR);
    col = mix(col, vec3(lobeColor.rgb),
              (1.0 - smoothstep(G_LOBE_E0, G_LOBE_E1, rl)) * G_LOBE_A);

    col *= 1.0 - G_TOP_AMT * (1.0 - smoothstep(0.0, G_TOP_END, p.y));

    col = clamp(col, 0.0, 1.0);

    vec3 cardCol = clamp(bg + (col - bg) * inten, 0.0, 1.0);

    float st = cuv.y * 2.0 * G_REF_Y / G_SCRIM_H;
    float sa = scrimAmt * clamp(1.0 - st / G_SCRIM_END, 0.0, 1.0);
    cardCol = g_over(cardCol, vec3(0.0), sa);

    return cardCol;
}

vec3 mfTap(vec2 uv) {
    return mfSrc(clamp(uv, vec2(0.0), vec2(1.0)));
}

vec3 mfBlurAt(vec2 uv, vec2 res, float radiusPx) {
    if (radiusPx < 0.35) { return mfTap(uv); }
    vec2 stp = radiusPx / max(res, vec2(1.0));
    vec3 sum = mfTap(uv) * 0.18;
    for (int i = 0; i < 8; i++) {
        float ang = (float(i) / 8.0) * 6.2831853;
        vec2 d = vec2(cos(ang), sin(ang));
        sum += mfTap(uv + d * stp * 0.55) * 0.075;
        sum += mfTap(uv + d * stp) * 0.0275;
    }
    return sum;
}

vec3 mfMotionAt(vec2 uv, vec2 res, float radiusPx, float angleDeg) {
    if (radiusPx < 0.35) { return mfTap(uv); }
    float th = angleDeg * 0.017453292;
    vec2 d = vec2(cos(th), sin(th)) * radiusPx / max(res, vec2(1.0));
    vec3 sum = vec3(0.0);
    for (int i = -8; i <= 8; i++) {
        sum += mfTap(uv + d * (float(i) / 8.0));
    }
    return sum / 17.0;
}

float mfLuma(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

float mfFilmGrain(vec2 uv) {
    float x = (uv.x + 4.0) * (uv.y + 4.0) * 10.0;
    return mod((mod(x, 13.0) + 1.0) * (mod(x, 123.0) + 1.0), 0.01) - 0.005;
}

float mfHash21(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float mfVnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(mfHash21(i), mfHash21(i + vec2(1.0, 0.0)), u.x),
        mix(mfHash21(i + vec2(0.0, 1.0)), mfHash21(i + vec2(1.0, 1.0)), u.x),
        u.y);
}

vec2 mfAspect(vec2 res) {
    return vec2(res.x / max(res.y, 1.0), 1.0);
}

vec3 mfFilter(vec2 uv, vec2 res, float mode, float ppp,
                float fAmount,
                float fScale,
                float fBlur,
                float fFade,
                float fSoft,
                float fAngle,
                float fGrain,
                float fBrightness,
                float fContrast,
                float fSaturation,
                float fRound,
                float fBevel,
                float fInset) {
    int m = int(mode + 0.5);
    vec3 col = mfTap(uv);

    if (m == 5) {
        float a = fBlur;
        col = mfBlurAt(uv, res, a * ppp);
    } else if (m == 6) {
        float a = fBlur;
        float b = fFade;
        float k = smoothstep(clamp(1.0 - b, 0.0, 0.999), 1.0, uv.y);
        col = mix(col, mfBlurAt(uv, res, a * ppp), k);
    } else if (m == 11) {
        col = mfMotionAt(uv, res, fBlur * ppp, fAngle);
    } else if (m == 7) {
        float a = fAmount;
        float b = fSoft;
        float halfDiag = length(res) * 0.5;
        float r = length((uv - vec2(0.5)) * res) / max(halfDiag, 1.0);
        float inner = mix(0.95, 0.15, clamp(b, 0.0, 1.0));
        float k = clamp((r - inner) / max(1.05 - inner, 0.001), 0.0, 1.0);
        col = col * (1.0 - clamp(a, 0.0, 1.0) * k);
    } else if (m == 8) {
        float a = fBrightness;
        col = clamp(col + vec3(a), vec3(0.0), vec3(1.0));
    } else if (m == 9) {
        float a = fContrast;
        col = clamp((col - vec3(0.5)) * a + vec3(0.5), vec3(0.0), vec3(1.0));
    } else if (m == 10) {
        float a = fSaturation;
        col = clamp(mix(vec3(mfLuma(col)), col, a), vec3(0.0), vec3(1.0));
    } else if (m == 1) {
        float a = fGrain;
        col = clamp(col + vec3(mfFilmGrain(uv) * a), vec3(0.0), vec3(1.0));
    } else if (m == 2) {
        float a = fAmount;
        float b = fScale;
        float s = max(b, 0.5);
        vec2 w = vec2(
            sin(uv.y * s * 6.2831853 + 1.3) + 0.5 * sin(uv.y * s * 12.9 + 0.7),
            cos(uv.x * s * 6.2831853 + 2.1) + 0.5 * cos(uv.x * s * 11.3 + 1.9));
        col = mfTap(uv + w * a * 0.02);
    } else if (m == 4) {
        float a = fAmount;
        float b = fScale;
        vec2 asp = mfAspect(res);
        vec2 cell = floor(uv * asp * max(b, 1.0));
        float h1 = mfHash21(cell);
        float h2 = mfHash21(cell + vec2(37.0, 17.0));
        vec2 off = (vec2(h1, h2) - vec2(0.5)) * a * 0.06 / asp;
        col = clamp(mfTap(uv + off) * (1.0 + (h1 - 0.5) * a * 0.35), vec3(0.0), vec3(1.0));
    } else if (m == 3) {
        float a = fAmount;
        float b = fBlur;
        vec2 asp = mfAspect(res);
        vec2 p = uv * asp * 42.0;
        vec2 n = vec2(mfVnoise(p), mfVnoise(p + vec2(7.3, 2.1))) - vec2(0.5);
        col = mfBlurAt(uv + n * a * 0.05 / asp, res, b * ppp);
    }
    return col;
}

vec4 shaderMain(vec2 position) {
    vec2 res = uResolution;
    vec2 p = position;
    vec2 frame = g_card_frame(res);
    vec2 halfExt = 0.5 * clamp(card, vec2(0.02), vec2(1.0)) * frame;
    vec2 q = p - 0.5 * res;
    float gs = max(min(halfExt.x / G_REF_X, halfExt.y / G_REF_Y), 0.0001);
    float r = clamp(radius * gs, 0.0, min(halfExt.x, halfExt.y));

    vec3 col = G_CANVAS;

    vec2 ldirC = (light - 0.5) * 2.0;
    col = mfs_card_shadow(col, q, halfExt, r, gs, ldirC, shadowAmt,
                          max(0.0, intensity), vec3(shadowColor.rgb));

    vec2 cres = 2.0 * halfExt;
    vec2 cuv = (q + halfExt) / max(cres, vec2(1.0));
    vec3 cardCol = mfFilter(cuv, cres, filter, frame.x / 393.0,
                              fAmount, fScale, fBlur, fFade, fSoft, fAngle, fGrain, fBrightness, fContrast, fSaturation, fRound, fBevel, fInset);

    vec2 dp = (q / gs + vec2(G_REF_X, G_REF_Y)) * G_DITHER_FR;
    cardCol = clamp(cardCol + vec3((g_hash(dp) - 0.5) * G_DITHER_AMP), 0.0, 1.0);

    float dCard = g_sd_round_box(q, halfExt, r);
    col = g_over(col, cardCol, 1.0 - smoothstep(-1.0, 1.0, dCard));

    return vec4(vec3(clamp(col, vec3(0.0), vec3(1.0))), 1.0);
}
