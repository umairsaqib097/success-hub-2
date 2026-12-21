// Success Hub book proxy — Cloudflare Pages Function.
// Route: /book?id=<drive-file-id>
// Phone par Google Drive ka connection band ho raha tha
// (ERR_CONNECTION_CLOSED), lekin apni website (pages.dev) chalti hai.
// Ye function server-side Drive se PDF la kar same-domain se stream
// karta hai, Range support ke saath, taake viewer progress dikha sake
// aur pages andar hi khulein. Koi key/secret nahi chahiye.
const BOOK_IDS = new Set([
  "1-z6EAw3A8_ZZkBEJEeGSg5icLhClUCET",
  "10OQQYD3q-k6-Oq9m-5PwC5mg7Y2rbX_4",
  "10seBJAaN5l1CW_sRWKto4WQZRqnKqaFz",
  "11SMlZk9Z3mdAG49ewxxK0ge1DnvyKViZ",
  "11xFErLIzGIuQgZDShaBLbpkoE2cQxNjz",
  "11xsJrNr0ONZO8wJUSIq8p0SiK7tLyWZP",
  "120tl2Vz_PhCAAqtivosUlnh9DOiQ3Fs8",
  "123DgBjogcrIMp7NURsDTy55lT3gPZ-cK",
  "123L_ClDHd6uH9Sw-83rkAIoGhuEQNomZ",
  "125VXr4hNUS_90tLX0Vx6aASghIKBcfKI",
  "1lkcoWJUWcTdYKyRVnIf0Tcc_xQYaJFAI",
  "12c5yKIIjnyVjiV89OOKDGtE-amxkVrfF",
  "12eVQL6knNPkA3CVpJvNIXOYmeYK21Aws",
  "13HfdenXkBOLf_3kHQHV_VH4MzoalQqXX",
  "13hHZDDx9dDi3spCIMclj7CVkQ1t50eVP",
  "14MARLXThhqecaUPsESYmf8qmRyYG73DX",
  "14TEL4poDp5vvAP7JZ3dYXJ4U_9fPexm3",
  "14gpKIFOBN5ndqGbIVAT75xTrqGVXhwXH",
  "14uhOVjM1vc7uPc7qv-k6lUNDwUo1v5-K",
  "163X3OsLZs03Q7rBMc_RP51PSPbLcy6vm",
  "17o-AGE3z00m-z8Kih389pmAeWolTxA2N",
  "17pwBhL5Zcr19mcEZwa0hXuG62SYC-YfV",
  "18Ecfv-K0CgEzXFwgQxZCzCTQMq2yX1AE",
  "18a4njd6UQeQo6j97p7ieIrsg-PQ3Qk6n",
  "18tSuH5M7a5QSarmm-hkIggxImtSp6M73",
  "19PU6OLJ8gwJn5byZOnW8HugorFTBMbKW",
  "19m8yrU20whmA7vVkEf6i6Ej7rbkPJBbv",
  "1Ba8QJM31iXxivUuKZLIAZZJ17PejDENB",
  "1C69gAPjeD2yKfyvDG97kZIiTGJwCbTr2",
  "1DIhnZpXMa_5-GiS4KLq9B0ITTAOnPlr4",
  "1DMUvz0VROcYVIebGgPa_ru6HDf9cSwWZ",
  "1DZM5FjdhBaVlU1FeGFPBAiofP6w6Rt3I",
  "1Dc3uLt6sUFRPqOeIiHpGKkubOMPOxsz5",
  "1WDl6Vy0FQ4A10-qyYg6cipaaniWI9CIB",
  "1DvhLz3Z_FusF9Wyv2EeItrXSucBLpoCp",
  "1EFPSWwGq32iIT-eDGKqtVjMsOeoMHUAD",
  "1FOp-kWZ_Z7hLcMsFaVxAkuzIdWVO56oe",
  "1G1H_iVUiKOmAY1MUWr4wSVJISbeoUB0Z",
  "1GKPcqeq_ZTI-HLGyyF-hcr8XFl0tH4zc",
  "1GoMHXY1XOB1O3Z1RFOMY6eWOplgAyP7-",
  "1Gs2TIBIS5TumiHy1WlCm6yDYFyQnGSeH",
  "1HcbMUz-XrbWcLWVvGaTVMJ5XowQ4DXaf",
  "1I5P8N1SFoRxqjHtGP73Vc19sLy93p8vd",
  "1IAobikFrUu0aZ7nGGYVdVb6OAtDjzPVd",
  "1IHxM96F221JY3uL4jEIRWQ8NxskXyilF",
  "1IbiMbrImlEJzNgQgQ9CXrB1bJVIcIthT",
  "1IcRoT1RqG2gwhbyHeO93PKnN3d8_FDCE",
  "1IiZhg6zhdlXAYNz_piPnCb4_wggIFMN2",
  "1JGSOgl61IFiwosrBQQVwLOo8FEt2tDA1",
  "1JPgnI_hL6D0EMPG36IdjcqB2OFBHLp52",
  "1JPpfuD0Qk1VdDe9q3fVm6GZLi1-nuBab",
  "1JpqDG39mhcFxq0cx1pRfx3_lLR6xwsLs",
  "1K9AWmNIjYFUNWE_F8JkELmlEkZO9Ms85",
  "1LNXCmSfpIBA2OgHSx1wn_FeOzvr-MKbn",
  "1MJaRDwgBkdC6-ADZAh1-wc72PeNR8TLj",
  "1MjEGc8wJjMhSyyWFghg_beASRVnEqELb",
  "1Nm-dlT0jwgFSVKaKJ6wuGGkj_naMKfsQ",
  "1OYkUT_VF_8j2UJ1_yljPa4jvLDOsO-W7",
  "1Oar7_KC6r5UHwMkYV-e5GR6yZRVbhr0k",
  "1OfKr3W7ysNLubV4pJT3Rcbzu566mRd_w",
  "1P7A3MzWR4r6SKPrQMGaDzXtkgI3Th_di",
  "1PQMrP44cXssuI1OJDCPE1YPz4dhwi_sY",
  "1PWf_MRhpuetoAMYJGCfnANMTjqXxRM4x",
  "1Q9xJqkTZ83DPPHa710KExHZWENebCtDC",
  "1RbV-xNcr1EQWCq-vFLhEPQOvKR-ypou2",
  "1SOthleP3bosiOobT5Zwbi0Ceq7J091pc",
  "1SwNLNJXjygB7BQ6nOPlwlDUt5o8MSL39",
  "1TyV2p2dxexTpbTvL-PqK5kLfn2XmSD6A",
  "1UNoKKjJj3XxDIzypldyBrcIndgE9AfaS",
  "1UxKj6IhIPmwA3UWV84e-3ZZl-1pN65vg",
  "1VjslGe1d421x--q0gxAn2l4tYx3zAKF3",
  "1WUraJ-KY41PRDW0SyDN_qmf45rOxyHeG",
  "1XnbK7uOq7rn5IEZOxxqrOzGvVuCxUDX8",
  "1OwT0DGdQUunbTVq8mc4raZgzZeVj8qLn",
  "1YxAHOKvHXjdzQVy_RvoZeuugrHL3t0_e",
  "1Z6_q9lf4H2zdXw_VInOMIUZRLFG_QL8X",
  "1ZOzM3hFOXkTLzfbTJ3JSLnWcftxZ0mg3",
  "1ZUhUAkGyAxbVAWIWNF6G3m1q4HTWk604",
  "1_3_fJt9AWxRP7AQEmvhVb8n6rOOlqv3q",
  "1_E6f2daSK68EXKe4s-JdpzlJWcIJs6ki",
  "1_ZseEY6DSDJZ70bY-xwzNcvDt27jJ3fY",
  "1_xPfvPPDr-pzDAOfcLlgXPd9r5tDZgRs",
  "1aLZM3juxqvFbXFpv11MVLWuhaLwe86g-",
  "1afDFrcvKT-8DeVz0Ro3RaeIcHBUeiqLh",
  "1ak-QGv9mARFhlwuY703fHzYr4taT6SOe",
  "1alJkhKZwl1xcxl067mwF64qUCWUZ1qIM",
  "1aqVKG8-2-AIG3Y2K65C1KWZWB1R7XisG",
  "1c4x62XDG-TbhF2-Aj_VIxhnm-8t8e2Ua",
  "1cPKPU_FjEaG2y3Tslsus5WqX48jcZqfd",
  "1cWaeH4aUC0xJi2kbYkmrENXmU-NnBx6L",
  "1cb7vS2EPLxdBJw_JWifjXZB1NriBoRJB",
  "1dAS1tPwg-kAAaN6dF1M-InwLJwl8OTWK",
  "1dwl4glSoZ2c1AYVKXH1IIkTSC4B3s97E",
  "1e5GPdHGhyfwq-RNjAJVAbXOt6Z3oP70h",
  "1ePELIBDXkBxWUvYNwVGaFVwGpTH0EVHS",
  "1lrxv0U6lvaCNUXo941G4p8y68w_CpcLP",
  "1fmRCK-UoOzopyVLNYW9FlpknziMlGId0",
  "1fpvfnz1sb6arKs8fcumu-Hgl4LjM34eh",
  "1gQqk-gR9TUj_cfkcAFIrQFLtoCfRwyET",
  "1h3gMVXggJV8_wo9agIqOEsx6_5waXz3v",
  "1hF6KbStUGs4LiDy817sI23WFS682tb80",
  "1h_hxXFWa9P7iANGsCxL7yJLzKoBawP_3",
  "1hjYIne7bxgY91E_ZhUmRunJtT2jDlvGd",
  "1hpdlUNGLZn6LPFIawwUlB3apxin2P6EU",
  "1hvMVMj8ygB9ir4HzhYLSxi9qXlx9GaH3",
  "1i5rSwU8pGXNuLlzKUDwrWacPMucSVOvF",
  "1iJKrX8KhVtskhePLUZn8kYF2VxdaRw1r",
  "1iOVilJOB29LSynrEGb8EIwdtte_AVEZj",
  "1iV9ZsXm67rKcJvpeYzIH6-iINF95Z_ff",
  "1jCJXYcTsQHPLtkfiwg_VFmv5RB_kwJt6",
  "1jOIZC6B2lSPDofjH23274YfAbn9hTtnf",
  "1jsODAQskQsmY_SUp_4xJS7_4VB2lEfat",
  "1juK6D7Z8G9el_ndHbdXqgruDU75tVFH6",
  "1k_i-Su8oPQ2h1vQdoSfoqRux5SgYFxBR",
  "1kgBQB3sQ_rkfm9QsWPnX7Pkd6ATMhCfV",
  "1kiaCqhXsXuuZ7HAAuXYfjl4_WaBf-ARS",
  "18QwWuls-6dHt4TM2KQFCEq7kjUt7II2c",
  "1jFhWw3Bzju7E44ILyyOsW7W_xzjp2vvt",
  "1gxftZlqG-8eb_CHYMeAZxSN_XKqw_h_I",
  "1lmfd019QlRWK-ZBJr0Ze7eLPU1PxIbfs",
  "1mDTFzH_fwjl-ZA7peQpVAxE00C3GQ2MX",
  "1mWBO-wzXqv0Oq9oazcjM-Y16EqmPqBtj",
  "1nihyc6mbyX0HHbfkGpFzcIUX2-lDJPPP",
  "1o1KKNfM4RluZYf-pKgE7f7tuJjtCBxdc",
  "1ohWq-zOojLu0vPut9zBqUUqoiyY1gFGF",
  "1UZWpMZqDULa2LQxOxmS2Kx9xmt9MhpmR",
  "1piyndlFhA-eUp6sXxap58yxF7Ocsi52x",
  "1pyHTreo1lqtubCL0iGBZDNFwoRaebxAG",
  "1rgc26B-F1rzBXP9g0QVAhyNos2n6ko6W",
  "1qdIPBXxaVHia6BVInY8uXWmzKkzGZ09Y",
  "1qdbKbuuHT80byq6gO1i6l6konU0lAoDW",
  "1qir-o2wxq9gpWnOC1oBR4_iRlhbQJCea",
  "1rH5qC3FM12nPcH1zIVbm25tMKWxMv-3P",
  "1rtZ0dcffy5v-TQljJZ2YNTO5ZZC_O461",
  "1sFbjGywYVGruGfGyJScFGupjfKqeRg5m",
  "1tRVlPcavhK4pnbOXcJoQ5FpK1dZ2_Vpl",
  "1tc4UyYM3fRW_U9XtfmPRMciRgCzZI7N2",
  "1tyeA7dylxYzNFqQlF67JNV78tl03l2l4",
  "1uFeKHyzJd4Eb8dcyYFSeQVm7lF5R_QoE",
  "1vLP6vYzW6BoOVJJNnRjduaNpFCouWDM-",
  "1wcbkbayvUt5nv_GSvHBdVBMplTuGwLVR",
  "1wqc8Zvqk26bxBxyy-lXP1VTjn1xdgObj",
  "1xILPltjouw1goPElJ0GiaWzfK9d0iU12",
  "1xvIrc83nySxsysX5g6u7YN-yFeGe3QLb",
  "1yKlB9hKd9tkz00xkmnNhzPD75mTYDzuF",
  "1zcFk3RFMgOqGpsZWtJi67kSAyDgC9kw_",
  "1zwwnWgxOCoIWX5AdXB-zbVMzX6C7toe5"
]);
export async function onRequest(context) {
  const { request } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  // Sirf Drive file id ki shakal qabool hai — open proxy nahi hai.
  if (!BOOK_IDS.has(id)) {
    return new Response("Bad book id", { status: 400 });
  }
  const upstream =
    "https://drive.usercontent.google.com/download?id=" +
    encodeURIComponent(id) +
    "&export=download&confirm=t";
  const headers = {};
  const range = request.headers.get("Range");
  if (range) headers["Range"] = range;
  let resp;
  try {
    resp = await fetch(upstream, { method: request.method, headers });
  } catch (e) {
    return new Response("Book source unreachable", { status: 502 });
  }
  if (!resp.ok && resp.status !== 206) {
    return new Response("Book source error " + resp.status, { status: 502 });
  }
  const out = new Headers();
  out.set("Content-Type", "application/pdf");
  out.set("Accept-Ranges", "bytes");
  out.set("Cache-Control", "public, max-age=86400");
  out.set("Access-Control-Allow-Origin", "*");
  for (const h of ["Content-Length", "Content-Range"]) {
    const v = resp.headers.get(h);
    if (v) out.set(h, v);
  }
  return new Response(request.method === "HEAD" ? null : resp.body, {
    status: resp.status,
    headers: out,
  });
}
