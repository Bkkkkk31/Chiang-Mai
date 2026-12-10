(() => {
  "use strict";
  const D = window.CM_DISTRICTS,
    $ = (id) => document.getElementById(id),
    main = $("main"),
    all = D.flatMap((d) =>
      d.places.map((p) => ({ ...p, district: d.name, did: d.id })),
    ),
    groups = [...new Set(D.map((d) => d.group))];
  const E = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const maps = (s) =>
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(s + " เชียงใหม่");
  const get = (k, f) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? f;
      } catch {
        return f;
      }
    },
    set = (k, v) => {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    };
  let plan = get("cm_atlas_plan", []).filter((id) =>
      all.some((p) => p.id === id),
    ),
    budget = get("cm_atlas_budget", {
      people: 1,
      days: 1,
      transport: 0,
      food: 0,
      stay: 0,
      other: 0,
    });
  let group = "ทั้งหมด",
    category = "ทั้งหมด",
    query = "";
  const pages = [
    ["history", "ประวัติ"],
    ["motto", "คำขวัญ"],
    ["food", "อาหาร"],
    ["song", "เพลงประจำจังหวัด"],
    ["flag", "ธงประจำจังหวัด"],
    ["flower", "ดอกไม้ประจำจังหวัด"],
    ["tree", "ต้นไม้ประจำจังหวัด"],
    ["overview", "ข้อมูลทั่วไป"],
    ["seal", "ตราสัญลักษณ์"],
    ["places", "สถานที่ท่องเที่ยว"],
    ["map", "แผนที่จังหวัดเชียงใหม่"],
    ["governor", "ผู้บริหารจังหวัด"],
    ["districts", "ข้อมูลอำเภอ"],
    ["souvenirs", "ของฝากประจำจังหวัด"],
    ["summary", "บรรยายสรุปจังหวัด"],
    ["related", "เว็บไซต์ที่เกี่ยวข้อง"],
    ["author", "ผู้จัดทำ"],
  ];
  const url =
    "https://thai.tourismthailand.org/Destinations/Provinces/Chiang-Mai/101";
  const link = (u, t) =>
    `<a class="inline" href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(t)} ↗</a>`;
  const sec = (id, t, s) =>
    `<section class="section" id="${id}"><h2>${t}</h2>${s}</section>`;
  const head = (t, sub = "", crumb = "") =>
    `<div class="crumb" id="top"><a href="#home">หน้าแรก</a>${crumb ? `<span class="crumb-chevron">›</span><span>${E(crumb)}</span>` : ""}</div><div class="pagehead"><div><h1>${E(t)}</h1>${sub ? `<p class="lead">${E(sub)}</p>` : ""}</div></div><div class="article-meta"><span>สารานุกรมเชียงใหม่</span><button class="btn copy-link" data-action="copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>คัดลอกลิงก์หน้า</button></div>`;
  const districtCard = (d, i) =>
    `<a class="card" href="#district/${d.id}"><span class="num">${String(D.indexOf(d) + 1).padStart(2, "0")} / 25</span><h3>อำเภอ${E(d.name)}</h3><small class="muted">${E(d.en)}</small><p>${E(d.description)}</p><span class="tag">${E(d.group)}</span><div class="muted">${d.places.length} จุดน่าสนใจ · อ่านข้อมูล →</div></a>`;
  const placeCard = (p) =>
    `<article class="card"><span class="tag">${E(p.category)}</span><h3><a href="#place/${p.id}">${E(p.name)}</a></h3><small class="muted">อำเภอ${E(p.district)}</small><p>${E(p.description)}</p><div class="actions"><a class="btn" href="#place/${p.id}">รายละเอียด</a><a class="btn" href="${maps(p.name + " " + p.district)}" target="_blank" rel="noopener">แผนที่ ↗</a><button class="btn" data-add="${p.id}">${plan.includes(p.id) ? "เพิ่มแล้ว" : "＋ เพิ่มในทริป"}</button></div></article>`;
  function searchForm() {
    return `<form class="search" id="searchForm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="searchInput" aria-label="ค้นหาข้อมูลเชียงใหม่" placeholder="ค้นหาอำเภอ สถานที่ หรืออาหาร..." autocomplete="off"><button class="btn primary">ค้นหา →</button></form><div id="suggestions" class="search-results" hidden></div>`;
  }
  const foods = [
    ["ข้าวซอย", "บะหมี่น้ำแกงกะทิและเครื่องแกง กินกับผักกาดดอง หอมแดง มะนาว"],
    ["ไส้อั่ว", "ไส้กรอกปรุงสมุนไพรและเครื่องแกง"],
    ["น้ำพริกหนุ่ม", "พริกหนุ่มย่างตำกับเครื่องปรุง กินกับแคบหมูหรือผัก"],
    ["แกงฮังเล", "แกงเนื้อหมูรสกลมกล่อม มีกลิ่นเครื่องเทศ"],
    ["น้ำพริกอ่อง", "น้ำพริกที่มีมะเขือเทศและหมูสับ"],
    ["ขนมจีนน้ำเงี้ยว", "เส้นขนมจีนกับน้ำแกงมะเขือเทศและดอกงิ้ว"],
    ["ลาบคั่ว", "ลาบปรุงเครื่องเทศแบบภาคเหนือที่ผ่านความร้อน"],
    ["แกงโฮะ", "อาหารเหนือที่นำส่วนประกอบหลายอย่างมาผัดหรือปรุงรวมกัน"],
    ["ข้าวแต๋น", "ข้าวเหนียวทอดกรอบ เป็นของฝาก"],
    ["แคบหมู", "หนังหมูทอดกรอบ นิยมกินคู่กับน้ำพริก"],
  ];
  const sourceList = [
    ["ททท. — ข้อมูลจังหวัดและ 25 อำเภอ", url],
    ["เว็บไซต์จังหวัดเชียงใหม่", "https://www.chiangmai.go.th/web2556/"],
    [
      "ศูนย์มรดกเมืองเชียงใหม่ — ประวัติศาสตร์ล้านนา",
      "https://cmocity.com/lanna-history/",
    ],
    [
      "ศูนย์มานุษยวิทยาสิรินธร — สารานุกรมวัฒนธรรมไทย",
      "https://db.sac.or.th/thailand-cultural-encyclopedia/detail.php?id=9071",
    ],
    ["กรมอุทยานแห่งชาติ สัตว์ป่า และพันธุ์พืช", "https://www.dnp.go.th/"],
    ["กรมการปกครอง", "https://www.dopa.go.th/"],
    [
      "เทศบาลตำบลเวียงพร้าว — สถานที่ท่องเที่ยว",
      "https://www.wiangphrao.go.th/all_tourist?lang=th",
    ],
    [
      "Thailand Tourism Directory — วัดดอยแม่ปั๋ง",
      "https://www.thailandtourismdirectory.go.th/th/attraction/5160",
    ],
    [
      "Thailand Tourism Directory — กาดเมืองผีและถ้ำตับเตา",
      "https://www.thailandtourismdirectory.go.th/attraction/98908",
    ],
  ];
  const refs = () =>
    sourceList.map(([n, u]) => `<p>${link(u, n)}</p>`).join("");
  function home() {
    return (
      head(
        "ค้นพบเชียงใหม่ ในมุมที่คุณเลือกเอง",
        "จากเมืองเก่าล้านนา สู่ยอดดอยและวิถีชุมชน สำรวจข้อมูลทั้ง 25 อำเภอได้ในที่เดียว",
      ) +
      searchForm() +
      `<div class="actions"><a class="btn primary" href="#districts">สำรวจ 25 อำเภอ →</a><a class="btn" href="#planner">วางแผนทริป</a></div><div class="hero"><a href="#district/mueang" class="hero-main"><div class="photo-text"><small>วัฒนธรรมล้านนา · เมืองเชียงใหม่</small><strong>เมืองเก่าและดอยสุเทพ</strong><small>อ่านเรื่องราว →</small></div></a><a class="hero-small" href="#district/chom-thong"><div class="photo-text"><small>ธรรมชาติ · จอมทอง</small><strong>ดอยอินทนนท์</strong></div></a><a class="hero-small" href="#district/mae-on"><div class="photo-text"><small>วิถีชุมชน · แม่ออน</small><strong>แม่กำปอง</strong></div></a></div><div class="metrics"><div><strong>${D.length}</strong><small>อำเภอในสารานุกรม</small></div><div><strong>${all.length}</strong><small>สถานที่และชุมชนแนะนำ</small></div><div><strong>${foods.length}</strong><small>อาหารและของกินพื้นเมือง</small></div></div>` +
      sec(
        "featured",
        "เลือกอำเภอที่อยากรู้จัก",
        `<div class="grid">${["mueang", "chom-thong", "mae-rim", "chiang-dao", "mae-on", "fang"].map((id) => districtCard(D.find((d) => d.id === id))).join("")}</div><div class="actions"><a class="btn primary" href="#districts">ดูครบ 25 อำเภอ →</a></div>`,
      ) +
      sec(
        "tools",
        "ทุกอย่างสำหรับการเดินทาง",
        `<div class="grid">${[
          ["places", "สถานที่ท่องเที่ยว", "ค้นหาตามหมวดหมู่"],
          ["history", "ประวัติศาสตร์ล้านนา", "เรียนรู้เมืองเชียงใหม่"],
          ["planner", "จัดทริปและงบ", "บันทึกสถานที่และคำนวณค่าใช้จ่าย"],
        ]
          .map(
            ([id, t, s]) =>
              `<a class="card" href="#${id}"><h3>${t}</h3><p>${s}</p><span class="muted">เปิดข้อมูล →</span></a>`,
          )
          .join("")}</div>`,
      )
    );
  }
  function districts() {
    return (
      head(
        "สารบัญ 25 อำเภอ",
        "เลือกอ่านข้อมูลอำเภอ หรือกรองตามลักษณะพื้นที่",
        "สารบัญอำเภอ",
      ) +
      `<div class="filters">${["ทั้งหมด", ...groups].map((g) => `<button class="btn ${g === group ? "active" : ""}" data-group="${E(g)}">${E(g)}</button>`).join("")}</div><div class="grid" id="districtList">${D.filter(
        (d) => group === "ทั้งหมด" || d.group === group,
      )
        .map(districtCard)
        .join(
          "",
        )}</div><p class="muted">หมวดพื้นที่เป็นการจัดกลุ่มเพื่อใช้งานเว็บไซต์ ไม่ใช่การแบ่งเขตทางราชการ</p>`
    );
  }
  function district(d) {
    return (
      head(
        "อำเภอ" + d.name,
        d.en + " · จังหวัดเชียงใหม่",
        "สารบัญอำเภอ / " + d.name,
      ) +
      sec(
        "about",
        "ข้อมูลทั่วไป",
        `<p>${E(d.description)}</p><p class="muted">กลุ่มพื้นที่: ${E(d.group)}</p><div class="actions"><a class="btn" href="${maps("อำเภอ" + d.name)}" target="_blank" rel="noopener">แผนที่อำเภอ ↗</a><a class="btn" href="#districts">กลับสารบัญอำเภอ</a></div>`,
      ) +
      sec(
        "attractions",
        "สถานที่และชุมชนแนะนำ",
        `<div class="grid place-grid">${all
          .filter((p) => p.did === d.id)
          .map(placeCard)
          .join("")}</div>`,
      ) +
      sec(
        "prepare",
        "ข้อควรรู้ก่อนเดินทาง",
        `<p>${d.group === "เมืองและวัฒนธรรม" ? "วางแผนเส้นทางและตรวจสอบวันเปิดของตลาด วัด และแหล่งเรียนรู้ แต่งกายสุภาพเมื่อเข้าศาสนสถาน" : "ตรวจสอบสภาพอากาศ เส้นทางขึ้นเขา และเงื่อนไขการเข้าพื้นที่อนุรักษ์ก่อนออกเดินทาง ควรเผื่อเวลาและติดต่อผู้ดูแลสถานที่"}</p><p>${link(url, "ตรวจสอบข้อมูลเพิ่มเติมจาก ททท.")}</p>`,
      ) +
      sec(
        "next",
        "สำรวจอำเภออื่น",
        `<div class="actions"><a class="btn" href="#district/${D[(D.indexOf(d) + 24) % 25].id}">← ${E(D[(D.indexOf(d) + 24) % 25].name)}</a><a class="btn" href="#district/${D[(D.indexOf(d) + 1) % 25].id}">${E(D[(D.indexOf(d) + 1) % 25].name)} →</a></div>`,
      )
    );
  }
  function places() {
    const cats = ["ทั้งหมด", ...new Set(all.map((p) => p.category))],
      list = all.filter(
        (p) =>
          (category === "ทั้งหมด" || p.category === category) &&
          (!query ||
            `${p.name} ${p.district} ${p.description}`
              .toLowerCase()
              .includes(query.toLowerCase())),
      );
    return (
      head(
        "สถานที่ท่องเที่ยวเชียงใหม่",
        "รวมจุดเที่ยวและชุมชนแนะนำจากทุกอำเภอ",
        "สถานที่ท่องเที่ยว",
      ) +
      `<form class="search" id="placeSearch"><input id="placeQuery" value="${E(query)}" placeholder="ค้นหาชื่อสถานที่หรืออำเภอ" aria-label="ค้นหาสถานที่"><button class="btn primary">ค้นหา</button></form><div class="filters">${cats.map((c) => `<button class="btn ${c === category ? "active" : ""}" data-cat="${E(c)}">${E(c)}</button>`).join("")}</div><p class="muted">พบ ${list.length} รายการ</p><div class="grid place-grid">${list.map(placeCard).join("") || "<p>ไม่พบสถานที่ที่ตรงกับคำค้น</p>"}</div>`
    );
  }
  function detail(p) {
    return (
      head(
        p.name,
        "อำเภอ" + p.district + " · " + p.category,
        "สถานที่ท่องเที่ยว",
      ) +
      sec(
        "details",
        "เกี่ยวกับสถานที่",
        `<p>${E(p.description)}</p><div class="actions"><a class="btn primary" href="${maps(p.name + " " + p.district)}" target="_blank" rel="noopener">เปิด Google Maps ↗</a><button class="btn" data-add="${p.id}">${plan.includes(p.id) ? "เพิ่มแล้ว" : "＋ เพิ่มในทริป"}</button><a class="btn" href="#district/${p.did}">ข้อมูลอำเภอ</a></div>`,
      ) +
      sec(
        "visit",
        "การเตรียมตัว",
        `<p>ตรวจสอบเวลาเปิด ค่าเข้าชม และข้อจำกัดการเข้าพื้นที่จากเจ้าของสถานที่ก่อนเดินทาง ข้อมูลนี้เป็นบทความแนะนำ ไม่ใช่ข้อมูลเรียลไทม์</p><p>${link(url, "ข้อมูลการท่องเที่ยวเชียงใหม่")}</p>`,
      )
    );
  }
  function planner() {
    return (
      head(
        "จัดทริปและงบประมาณ",
        "บันทึกสถานที่ที่สนใจและประมาณค่าใช้จ่ายด้วยตัวเอง",
        "จัดทริป",
      ) +
      sec(
        "saved",
        "สถานที่ในทริป",
        `<div id="planList">${
          plan.length
            ? plan
                .map((id, i) => {
                  let p = all.find((p) => p.id === id);
                  return `<div class="plan-row"><span>${i + 1}. <a href="#place/${id}">${E(p.name)}</a> <small class="muted">${E(p.district)}</small></span><div class="row"><button class="btn" data-move="${i}" data-direction="-1" ${i === 0 ? "disabled" : ""}>↑</button><button class="btn" data-move="${i}" data-direction="1" ${i === plan.length - 1 ? "disabled" : ""}>↓</button><button class="btn" data-remove="${id}">ลบ</button></div></div>`;
                })
                .join("")
            : "<p>ยังไม่มีสถานที่ในทริป</p>"
        }</div><div class="actions"><a href="#places" class="btn primary">＋ เลือกสถานที่</a><button class="btn" data-action="export">ส่งออกแผนทริป</button></div>`,
      ) +
      sec(
        "budget",
        "ประมาณค่าใช้จ่าย",
        `<div class="fields">${[
          ["people", "จำนวนคน"],
          ["days", "จำนวนวัน"],
          ["transport", "ค่าเดินทางรวม (บาท)"],
          ["food", "ค่าอาหารรวม (บาท)"],
          ["stay", "ค่าที่พักรวม (บาท)"],
          ["other", "ค่าใช้จ่ายอื่นรวม (บาท)"],
        ]
          .map(
            ([k, l]) =>
              `<label>${l}<input type="number" min="${["people", "days"].includes(k) ? 1 : 0}" step="1" data-budget="${k}" value="${E(budget[k])}"></label>`,
          )
          .join(
            "",
          )}</div><div class="notice" id="total"></div><p class="muted">ค่าใช้จ่ายเป็นตัวเลขที่กรอกเอง ไม่ใช่ราคาเสนอขายหรือข้อมูลราคาปัจจุบัน</p>`,
      )
    );
  }
  const info = {
    overview: () =>
      head(
        "รู้จักเชียงใหม่",
        "เมืองสำคัญของภาคเหนือและศูนย์กลางมรดกล้านนา",
        "รู้จักเชียงใหม่",
      ) +
      sec(
        "geo",
        "ภูมิศาสตร์",
        `<p>เชียงใหม่มีทั้งที่ราบลุ่มแม่น้ำปิง แอ่งหุบเขา และภูเขาสูง พื้นที่ดอยอินทนนท์เป็นจุดสูงที่สุดของประเทศไทย ภูมิประเทศที่หลากหลายส่งผลต่อการเกษตร วิถีชุมชน และการเดินทาง</p>`,
      ) +
      sec(
        "admin",
        "การปกครอง",
        '<p>จังหวัดเชียงใหม่แบ่งเป็น 25 อำเภอ ครอบคลุมพื้นที่เมือง ชุมชนเกษตร และพื้นที่ภูเขา</p><a class="btn primary" href="#districts">ดูครบ 25 อำเภอ</a>',
      ) +
      sec(
        "identity",
        "อัตลักษณ์ท้องถิ่น",
        "<p>ภาษาคำเมือง ศิลปกรรมล้านนา วัดวาอาราม งานฝีมือ และอาหารเหนือเป็นส่วนหนึ่งของอัตลักษณ์เชียงใหม่ ขณะเดียวกันจังหวัดมีชุมชนหลากหลายกลุ่มชาติพันธุ์และวิถีชีวิต</p>",
      ) +
      sec(
        "economy",
        "เศรษฐกิจ",
        "<p>กิจกรรมเศรษฐกิจสำคัญประกอบด้วยการท่องเที่ยว การบริการ การค้า การศึกษา เกษตร และหัตถกรรม โดยมีลักษณะแตกต่างกันตามพื้นที่</p>",
      ),
    history: () =>
      head(
        "ประวัติศาสตร์ล้านนา",
        "จากการสร้างเมืองเชียงใหม่สู่จังหวัดในปัจจุบัน",
        "ประวัติศาสตร์",
      ) +
      sec(
        "timeline",
        "ลำดับเหตุการณ์สำคัญ",
        `<div class="timeline"><article><small>พ.ศ. 1839 · ค.ศ. 1296</small><h3>สถาปนาเมืองเชียงใหม่</h3><p>พญามังรายทรงสร้างเชียงใหม่เป็นเมืองสำคัญของอาณาจักรล้านนา บริเวณเชิงดอยสุเทพและลุ่มน้ำปิง</p></article><article><small>พ.ศ. 2101 เป็นต้นมา</small><h3>ช่วงอำนาจพม่า</h3><p>เชียงใหม่อยู่ภายใต้อำนาจพม่าเป็นเวลายาวนาน ก่อนฟื้นฟูเมืองและความสัมพันธ์กับสยามในเวลาต่อมา</p></article><article><small>ปลายคริสต์ศตวรรษที่ 19 เป็นต้นมา</small><h3>การปฏิรูปการปกครอง</h3><p>หัวเมืองล้านนาเข้าสู่ระบบมณฑลและการบริหารราชการแบบจังหวัด โดยเชียงใหม่ยังมีบทบาทสำคัญในภูมิภาคเหนือ</p></article></div><p>${link("https://cmocity.com/lanna-history/", "อ่านประวัติศาสตร์ล้านนาเพิ่มเติม")}</p>`,
      ) +
      sec(
        "heritage",
        "ร่องรอยที่ยังพบได้",
        "<p>คูเมือง ประตูเมือง วัดเชียงมั่น วัดเจดีย์หลวง และวัดพระธาตุดอยสุเทพ ช่วยให้เข้าใจพัฒนาการของเมืองและศิลปกรรมล้านนา</p>",
      ),
    food: () =>
      head(
        "อาหารและของฝาก",
        "รู้จักรสชาติและงานฝีมือพื้นเมือง",
        "อาหารและของฝาก",
      ) +
      sec(
        "dishes",
        "อาหารเหนือ",
        `<div class="grid">${foods.map(([n, s]) => `<article class="card"><h3>${E(n)}</h3><p>${E(s)}</p></article>`).join("")}</div>`,
      ) +
      sec(
        "souvenirs",
        "ของฝากและหัตถกรรม",
        "<p>ร่มบ่อสร้าง ผ้าทอ เครื่องเงินวัวลาย งานไม้บ้านถวาย กาแฟและชาจากพื้นที่สูง เป็นตัวอย่างสินค้าท้องถิ่น ควรเลือกซื้อจากผู้ผลิตหรือร้านที่ระบุแหล่งผลิตชัดเจน</p>",
      ),
    culture: () =>
      head(
        "วัฒนธรรมและประเพณี",
        "มรดกล้านนาและความหลากหลายของชุมชน",
        "วัฒนธรรม",
      ) +
      sec(
        "festivals",
        "ประเพณีสำคัญ",
        "<h3>ยี่เป็ง</h3><p>ประเพณีเดือนยี่ของล้านนา มีการจุดผางประทีปและกิจกรรมทางศาสนา ตรวจสอบข้อกำหนดการปล่อยโคมในแต่ละปี</p><h3>ปี๋ใหม่เมือง</h3><p>เทศกาลสงกรานต์แบบล้านนา มีการสรงน้ำพระ รดน้ำดำหัวผู้ใหญ่ และกิจกรรมชุมชน</p><h3>ใส่ขันดอกบูชาอินทขิล</h3><p>ประเพณีที่เชื่อมโยงกับเสาหลักเมืองและความเชื่อของชาวเชียงใหม่</p>",
      ) +
      sec(
        "craft",
        "ภาษา ศิลปะ และงานฝีมือ",
        "<p>คำเมือง งานแกะสลักไม้ เครื่องเงิน ผ้าทอ และร่มกระดาษสะท้อนภูมิปัญญาท้องถิ่น รูปแบบงานศิลปะมีความแตกต่างตามชุมชนและยุคสมัย</p>",
      ),
    travel: () =>
      head(
        "ข้อมูลการเดินทาง",
        "วางแผนเที่ยวเมืองและพื้นที่ภูเขา",
        "การเดินทาง",
      ) +
      sec(
        "arrive",
        "การเดินทางสู่เชียงใหม่",
        "<p>เดินทางได้ด้วยเครื่องบินผ่านสนามบินเชียงใหม่ รถไฟสายเหนือ รถโดยสารระหว่างจังหวัด หรือรถยนต์ส่วนตัว ตรวจสอบตารางจากผู้ให้บริการโดยตรง</p>",
      ) +
      sec(
        "local",
        "การเดินทางภายในจังหวัด",
        "<p>ในเมืองมีรถโดยสารท้องถิ่น รถรับจ้างและบริการเรียกรถ ส่วนอำเภอภูเขาควรเตรียมรถให้เหมาะกับสภาพทางและตรวจสอบเส้นทางล่วงหน้า</p>",
      ) +
      sec(
        "season",
        "ฤดูกาลและการเตรียมตัว",
        "<p>ช่วงปลายปีถึงต้นปีอากาศมักเย็นกว่า ช่วงฤดูฝนอาจมีถนนลื่นและเส้นทางปิดชั่วคราว ช่วงหมอกควันควรตรวจสอบคุณภาพอากาศก่อนทำกิจกรรมกลางแจ้ง</p>",
      ) +
      sec(
        "links",
        "แหล่งตรวจสอบก่อนเดินทาง",
        `<p>${link("https://www.tmd.go.th/", "กรมอุตุนิยมวิทยา")}</p><p>${link("https://air4thai.pcd.go.th/", "Air4Thai")}</p><p>${link("https://www.dnp.go.th/", "กรมอุทยานแห่งชาติ")}</p>`,
      ),
    sources: () =>
      head(
        "แหล่งข้อมูลและหมายเหตุ",
        "เว็บไซต์เพื่อการเรียนรู้ ไม่ใช่เว็บไซต์หน่วยงานราชการ",
        "แหล่งข้อมูล",
      ) +
      sec("reference", "แหล่งค้นคว้า", refs()) +
      sec(
        "limitations",
        "ขอบเขตข้อมูล",
        "<p>รายชื่ออำเภอตรวจเทียบกับข้อมูล ททท. บทความรายอำเภอและรายการแนะนำเป็นเนื้อหาเรียบเรียงเบื้องต้น มิใช่ทะเบียนสถานที่ทั้งหมด และยังต้องตรวจสอบข้อเท็จจริงรายรายการก่อนเผยแพร่เชิงทางการ ไม่แสดงคะแนน ราคา เวลาเปิด หรือภาพถ่ายที่ยังไม่ยืนยัน</p>",
      ),
  };
  const official = "https://www.chiangmai.go.th/web2556/",
    orst =
      "https://www.orst.go.th/iwfm_modal.asp?i=6%3B2%3B442PJG5813226226292222622&m=n",
    sac =
      "https://db.sac.or.th/thailand-cultural-encyclopedia/detail.php?id=9071",
    forest =
      "https://www.forest.go.th/nursery/%E0%B8%AA%E0%B8%B2%E0%B8%A3%E0%B8%B0%E0%B8%99%E0%B9%88%E0%B8%B2%E0%B8%A3%E0%B8%B9%E0%B9%89/%E0%B9%84%E0%B8%A1%E0%B9%89%E0%B8%A1%E0%B8%87%E0%B8%84%E0%B8%A5%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%88%E0%B8%B1%E0%B8%87%E0%B8%AB%E0%B8%A7%E0%B8%B1%E0%B8%94/",
    stat = "https://www.chiangmai.go.th/thaitogether/",
    sealFile = "https://commons.wikimedia.org/wiki/File:Seal_Chiang_Mai.svg",
    flagFile =
      "https://commons.wikimedia.org/wiki/File:Flag_Chiang_Mai_Province.png";
  const source = (u, t) =>
    `<p class="article-source">แหล่งข้อมูล: ${link(u, t)}</p>`;
  const facts = (rows) =>
    `<dl class="fact-list">${rows.map(([k, v]) => `<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join("")}</dl>`;
  const article = (key, subtitle, body) =>
    head(
      pages.find((x) => x[0] === key)[1],
      subtitle,
      pages.find((x) => x[0] === key)[1],
    ) + body;
  const motto =
    "ดอยสุเทพเป็นศรี ประเพณีเป็นสง่า บุปผชาติล้วนงามตา นามล้ำค่านครพิงค์";
  const sourceExtra = [
    ["บัญชีสัญลักษณ์จังหวัด — ราชบัณฑิตยสภา", orst],
    ["กรมป่าไม้ — ไม้มงคลพระราชทาน", forest],
    ["ข้อมูลจังหวัด (เอกสาร พ.ศ. 2563)", stat],
    [
      "รายชื่อผู้บริหารจังหวัด",
      "https://www.chiangmai.go.th/newweb/data/governor.php",
    ],
    [
      "ข่าวผู้บริหาร 9 ธันวาคม 2569",
      "https://www.chiangmai.go.th/managing/public/newsshow/15457",
    ],
    [
      "ต้นแบบโครงสร้างเมนูจังหวัดพิจิตร",
      "https://jatupol9999.github.io/html-css/",
    ],
  ];
  sourceList.push(...sourceExtra);
  Object.assign(info, {
    motto: () =>
      article(
        "motto",
        "ถ้อยคำที่สะท้อนอัตลักษณ์เมืองเชียงใหม่",
        `<div class="motto-panel">${motto}</div>` +
          sec(
            "meaning",
            "ความหมายของคำขวัญ",
            `<div class="grid">${[
              [
                "ดอยสุเทพเป็นศรี",
                "สื่อถึงดอยสุเทพและพระธาตุดอยสุเทพ ศาสนสถานสำคัญคู่เมือง",
              ],
              [
                "ประเพณีเป็นสง่า",
                "สะท้อนขนบธรรมเนียมล้านนา เช่น ยี่เป็ง ปี๋ใหม่เมือง และประเพณีบูชาอินทขิล",
              ],
              [
                "บุปผชาติล้วนงามตา",
                "กล่าวถึงความงามของพรรณไม้และไม้ดอกในพื้นที่ที่มีภูมิอากาศหลากหลาย",
              ],
              [
                "นามล้ำค่านครพิงค์",
                "นครพิงค์เป็นชื่อที่เชื่อมโยงเชียงใหม่กับแม่น้ำปิงและประวัติเมืองล้านนา",
              ],
            ]
              .map(
                ([t, d]) =>
                  `<article class="card"><h3>${t}</h3><p>${d}</p></article>`,
              )
              .join(
                "",
              )}</div><p class="muted">ความหมายเป็นคำอธิบายเรียบเรียงเพื่อการศึกษา</p>${source("https://anyflip.com/irwt/hcbu/basic", "ข้อมูลสารสนเทศปีการศึกษา 2566 หน้า 14")}`,
          ),
      ),
    song: () =>
      article(
        "song",
        "บทเพลงที่สื่อถึงเมืองเชียงใหม่และวัฒนธรรมล้านนา",
        sec(
          "music",
          "บทเพลงเกี่ยวกับเชียงใหม่",
          `<article class="card"><h3>นครเชียงใหม่</h3><p>บทเพลงจากละครเรื่องมหาเทวี ผลงานของหลวงวิจิตรวาทการ เป็นตัวอย่างเพลงไทยสากลยุคแรกที่กล่าวถึงเชียงใหม่</p>${link("https://sirindhornmusiclibrary.li.mahidol.ac.th/thai_contemporary_mu/ตอนที่110-เพลงไทยสากลที่แ/", "ค้นคว้าจากห้องสมุดดนตรี มหาวิทยาลัยมหิดล")}</article><article class="card"><h3>เพลงประจำเมือง — Art of เชียงใหม่</h3><p>รายการ Thai PBS นำเสนอเรื่องราวเมืองเชียงใหม่ผ่านดนตรี โดยวง Mild ถ่ายทอดและเรียบเรียง</p>${link("https://www.thaipbs.or.th/program/SongOfTheTown/episodes/67543", "รับชมจาก Thai PBS")}</article><article class="card"><h3>เชียงใหม่เมืองงาม</h3><p>อยู่ในชุดเพลงประจำจังหวัดของวงดนตรีกรมประชาสัมพันธ์ที่เผยแพร่ทางออนไลน์</p>${link("https://www.youtube.com/watch?v=TrqGfQPvElQ&t=409s", "ฟังเพลงจากชุดบันทึกเสียง")}</article><p class="muted">ยังไม่พบประกาศยืนยันว่าเพลงใดได้รับการกำหนดเป็นเพลงประจำจังหวัดอย่างเป็นทางการ จึงแสดงเป็นบทเพลงที่เกี่ยวข้อง ไม่คัดลอกเนื้อร้อง</p>`,
        ),
      ),
    flag: () =>
      article(
        "flag",
        "ธงและองค์ประกอบที่แสดงเอกลักษณ์จังหวัด",
        sec(
          "design",
          "ลักษณะของธง",
          `<div class="symbol-layout"><div class="flag-preview"><span>พื้นสีฟ้า</span><img src="https://upload.wikimedia.org/wikipedia/commons/b/bb/Seal_Chiang_Mai.svg" alt="ตราช้างเผือกในเรือนแก้ว ใช้ประกอบคำอธิบายธง" loading="lazy" decoding="async"><small>แผนภาพประกอบ ไม่ใช่ไฟล์ธงทางการ</small></div><div><p>ธงรูปสี่เหลี่ยมผืนผ้าพื้นสีฟ้า มีตราประจำจังหวัดอยู่บริเวณกึ่งกลาง รูปช้างเผือกภายในเรือนแก้ว</p><p>ตราที่อยู่กลางธงเป็นองค์ประกอบที่เชื่อมโยงกับประวัติศาสตร์นครเชียงใหม่และความรุ่งเรืองทางพุทธศาสนา</p>${link(flagFile, "ดูภาพธงจาก Wikimedia Commons")}</div></div>${source("https://anyflip.com/irwt/hcbu/basic", "ข้อมูลสารสนเทศปีการศึกษา 2566 หน้า 15")}<p class="muted">ใช้แผนภาพอธิบายแทนไฟล์ธงจาก Commons ซึ่งมีคำเตือนเกี่ยวกับสถานะลิขสิทธิ์</p>`,
        ),
      ),
    flower: () =>
      article(
        "flower",
        "ดอกทองกวาว — สีสันแห่งฤดูกาลในเชียงใหม่",
        sec(
          "identity",
          "ลักษณะดอกทองกวาว",
          facts([
            ["ชื่อไทย", "ทองกวาว"],
            ["ชื่อท้องถิ่น", "ก๋าว"],
            ["ชื่อวิทยาศาสตร์", "Butea monosperma (Lam.) Taub."],
            ["สีดอก", "ส้มถึงแดงส้ม"],
            ["วงศ์", "Fabaceae"],
          ]) +
            `<p>ดอกทองกวาวออกเป็นช่อบนกิ่งของต้นไม้ผลัดใบ เมื่อออกดอกพร้อมกันจะเห็นสีส้มแดงเด่นชัด มักพบดอกในช่วงฤดูแล้ง สีสันของดอกทำให้เป็นไม้ประดับที่มีเอกลักษณ์ในภาคเหนือ</p>${source("https://www.chiangmai.go.th/managing/public/newsshow/1509", "จังหวัดเชียงใหม่ — การรณรงค์ปลูกต้นไม้และดอกไม้ประจำจังหวัด")}${link(forest, "ดูภาพและข้อมูลพรรณไม้จากกรมป่าไม้")}`,
        ),
      ),
    tree: () =>
      article(
        "tree",
        "ทองกวาว — ไม้มงคลพระราชทานประจำจังหวัดเชียงใหม่",
        sec(
          "botany",
          "ข้อมูลพรรณไม้",
          facts([
            ["ชื่อ", "ทองกวาว"],
            ["ชื่อวิทยาศาสตร์", "Butea monosperma (Lam.) Taub."],
            ["ลักษณะ", "ไม้ยืนต้นผลัดใบ ใบประกอบสามใบย่อย"],
            ["ผล", "ฝักแบน"],
            ["จุดเด่น", "ออกดอกสีส้มแดงเป็นช่อ"],
          ]) +
            `<p>นิยมปลูกเพื่อความสวยงามและเป็นสัญลักษณ์ท้องถิ่น จังหวัดเชียงใหม่เคยจัดกิจกรรมรณรงค์ปลูกทองกวาวตามเส้นทางและหน่วยงานราชการเพื่อส่งเสริมพื้นที่สีเขียว</p>${source(forest, "กรมป่าไม้ — ไม้มงคลพระราชทานประจำจังหวัด")}${source("https://www.chiangmai.go.th/managing/public/newsshow/1509", "ข่าวจังหวัดเชียงใหม่ พ.ศ. 2555")}`,
        ),
      ),
    seal: () =>
      article(
        "seal",
        "ช้างเผือกในเรือนแก้ว",
        sec(
          "symbol",
          "ตราประจำจังหวัดเชียงใหม่",
          `<div class="symbol-layout"><figure class="symbol-figure"><img src="https://upload.wikimedia.org/wikipedia/commons/b/bb/Seal_Chiang_Mai.svg" alt="ตราประจำจังหวัดเชียงใหม่ รูปช้างเผือกในเรือนแก้ว" loading="lazy" decoding="async"><figcaption>${link(sealFile, "กรมศิลปากร / Wikimedia Commons (Public domain ตามหน้าภาพ)")}</figcaption></figure><div><h3>ช้างเผือก</h3><p>สื่อถึงช้างที่เจ้าผู้ครองนครเชียงใหม่น้อมถวายในรัชกาลที่ 2 และได้รับการขึ้นระวาง</p><h3>เรือนแก้ว</h3><p>สื่อถึงความรุ่งเรืองของพุทธศาสนาในดินแดนเชียงใหม่ ซึ่งเคยเป็นศูนย์กลางการศึกษาพระธรรม</p></div></div>${source(sac, "สารานุกรมวัฒนธรรมไทย ศูนย์มานุษยวิทยาสิรินธร")}`,
        ),
      ),
    map: () =>
      article(
        "map",
        "ที่ตั้งจังหวัดและการเข้าถึงข้อมูลเชิงพื้นที่",
        sec(
          "location",
          "ตำแหน่งจังหวัดเชียงใหม่",
          `<div class="card"><h3>แผนที่จังหวัด</h3><p>เชียงใหม่อยู่ทางภาคเหนือ มีพื้นที่ติดประเทศเมียนมา และจังหวัดแม่ฮ่องสอน เชียงราย ลำพูน ลำปาง และตาก</p><a class="btn primary" href="${maps("จังหวัดเชียงใหม่")}" target="_blank" rel="noopener noreferrer">เปิดแผนที่จังหวัด ↗</a><p class="muted">เปิดแผนที่จากผู้ให้บริการภายนอกเมื่อกดลิงก์ ไม่โหลดแผนที่เบื้องหลัง</p></div>`,
        ) +
          sec(
            "district-map",
            "แผนที่แยกตามอำเภอ",
            `<div class="grid">${D.map((d) => `<a class="card" href="${maps("อำเภอ" + d.name)}" target="_blank" rel="noopener noreferrer"><h3>${E(d.name)}</h3><span class="muted">${E(d.en)} · เปิดแผนที่ ↗</span></a>`).join("")}</div>`,
          ),
      ),
    governor: () =>
      article(
        "governor",
        "ข้อมูลผู้บริหารและการติดต่อราชการ",
        sec(
          "leadership",
          "ผู้ว่าราชการจังหวัด",
          `<div class="card"><span class="tag">ตรวจสอบ 10 ธันวาคม 2569</span><h3>นายทศพล เผื่อนอุดม</h3><p>ผู้ว่าราชการจังหวัดเชียงใหม่ ตามข่าวผู้บริหารของจังหวัดที่เผยแพร่วันที่ 9 ธันวาคม 2569</p>${source("https://www.chiangmai.go.th/managing/public/newsshow/15457", "ข่าวสารผู้บริหาร จังหวัดเชียงใหม่")}</div>`,
        ) +
          sec(
            "duties",
            "บทบาทการบริหาร",
            `<p>ผู้ว่าราชการจังหวัดกำกับการบริหารราชการส่วนภูมิภาค ประสานส่วนราชการ และขับเคลื่อนนโยบายและแผนพัฒนาจังหวัด โดยมีรองผู้ว่าราชการจังหวัดและหัวหน้าส่วนราชการร่วมปฏิบัติงาน</p><p>${link("https://www.chiangmai.go.th/newweb/data/governor.php", "รายชื่อคณะผู้บริหารล่าสุด")}</p><p>${link("https://www.chiangmai.go.th/newweb/data/governor_list.php", "ทำเนียบผู้ว่าราชการจังหวัด")}</p><p>${link(official, "เว็บไซต์จังหวัดเชียงใหม่")}</p><p class="muted">รายชื่อและตำแหน่งอาจเปลี่ยนแปลง ตรวจสอบกับเว็บไซต์ทางการก่อนนำไปอ้างอิง</p>`,
          ),
      ),
    souvenirs: () =>
      article(
        "souvenirs",
        "ผลิตภัณฑ์ท้องถิ่นและแหล่งหัตถกรรม",
        sec(
          "products",
          "ของฝากขึ้นชื่อ",
          `<div class="grid">${[
            [
              "ร่มบ่อสร้าง",
              "สันกำแพง",
              "ร่มกระดาษและผ้าที่ตกแต่งด้วยลวดลายงานฝีมือ",
            ],
            ["งานไม้บ้านถวาย", "หางดง", "งานแกะสลักและของตกแต่งจากไม้"],
            [
              "เครื่องเงินวัวลาย",
              "เมืองเชียงใหม่",
              "งานตีขึ้นรูปและสลักลวดลายโลหะ",
            ],
            ["ผ้าทอแม่แจ่ม", "แม่แจ่ม", "ผ้าซิ่นตีนจกและลวดลายท้องถิ่น"],
            ["กาแฟพื้นที่สูง", "หลายอำเภอ", "เมล็ดกาแฟจากแหล่งปลูกบนภูเขา"],
            ["ข้าวแต๋น", "หลายอำเภอ", "ข้าวเหนียวแปรรูปเป็นขนมทอดกรอบ"],
            [
              "ไส้อั่วและน้ำพริกหนุ่ม",
              "หลายอำเภอ",
              "ของกินพื้นเมือง ควรตรวจการเก็บรักษาก่อนเดินทาง",
            ],
            [
              "ชาจากพื้นที่สูง",
              "หลายอำเภอ",
              "ชาและผลิตภัณฑ์จากชุมชนเกษตรบนดอย",
            ],
          ]
            .map(
              ([n, l, d]) =>
                `<article class="card"><span class="tag">${l}</span><h3>${n}</h3><p>${d}</p></article>`,
            )
            .join("")}</div>`,
        ) +
          sec(
            "buy",
            "ข้อควรรู้ในการเลือกซื้อ",
            "<p>ตรวจสอบแหล่งผลิต ฉลาก และอายุการเก็บรักษา เลือกผลิตภัณฑ์จากผู้ผลิตที่ระบุแหล่งที่มาชัดเจน</p>",
          ),
      ),
    summary: () =>
      article(
        "summary",
        "ภาพรวมจังหวัดสำหรับทบทวนและประกอบรายงาน",
        sec(
          "facts",
          "ข้อมูลสำคัญ",
          facts([
            ["จังหวัด", "เชียงใหม่ (Chiang Mai)"],
            ["ภูมิภาค", "ภาคเหนือ"],
            ["จำนวนอำเภอ", String(D.length)],
            ["พื้นที่ตามข้อมูลจังหวัด พ.ศ. 2563", "20,107.057 ตารางกิโลเมตร"],
            ["ก่อตั้งเมือง", "พ.ศ. 1839 (ค.ศ. 1296)"],
            ["ต้นไม้และดอกไม้ประจำจังหวัด", "ทองกวาว"],
            ["ตราประจำจังหวัด", "ช้างเผือกในเรือนแก้ว"],
          ]) + source(stat, "ข้อมูลจังหวัดเชียงใหม่ พ.ศ. 2563"),
        ) +
          sec(
            "overview-summary",
            "บรรยายสรุป",
            `<p>เชียงใหม่เป็นศูนย์กลางสำคัญของล้านนา มีประวัติศาสตร์ยาวนานตั้งแต่การสร้างเมืองในสมัยพญามังราย ภูมิประเทศประกอบด้วยที่ราบลุ่มน้ำปิงและภูเขาสูง มีทั้งแหล่งโบราณคดี ศาสนสถาน ธรรมชาติ และชุมชนหัตถกรรม</p><p>เศรษฐกิจมีทั้งการค้า การบริการ การท่องเที่ยว การศึกษา และเกษตรกรรม วัฒนธรรมท้องถิ่นสะท้อนผ่านภาษา อาหาร งานฝีมือ และประเพณี เช่น ยี่เป็งและปี๋ใหม่เมือง การพัฒนาจังหวัดยังต้องคำนึงถึงการดูแลป่า ต้นน้ำ คุณภาพอากาศ และการอนุรักษ์มรดกทางวัฒนธรรม</p><div class="motto-panel">${motto}</div><p>${link(sac, "อ่านข้อมูลประวัติศาสตร์และวัฒนธรรมเพิ่มเติม")}</p>`,
          ),
      ),
    related: () =>
      article(
        "related",
        "เว็บไซต์หน่วยงานและแหล่งค้นคว้า",
        sec("official", "เว็บไซต์ที่เกี่ยวข้อง", refs()),
      ),
    author: () =>
      article(
        "author",
        "ข้อมูลผู้จัดทำเว็บไซต์",
        sec(
          "credit",
          "ผู้จัดทำ",
          `<div class="card"><h3>CHIANG MAI ATLAS</h3><p><h5>ชื่อผู้จัดทำ: นายกิตติพันธ์ เพชรงาม</p><p>สถาบัน / ชั้นเรียน: ม.5/4</p><p>วัตถุประสงค์: รวบรวมความรู้เกี่ยวกับจังหวัดเชียงใหม่ เพื่อการเรียนรู้และการวางแผนเดินทาง</p></h5><p class="muted"></p></div>`,
        ) +
          sec(
            "credit-source",
            "ที่มาของโครงสร้างเว็บไซต์",
            `<p>นำลำดับหมวดข้อมูลจากเว็บไซต์ตัวอย่างจังหวัดพิจิตรมาปรับใช้กับเชียงใหม่ โดยคงดีไซน์และระบบของ CHIANG MAI ATLAS</p>${link("https://jatupol9999.github.io/html-css/", "เว็บไซต์ตัวอย่างจังหวัดพิจิตร")}`,
          ),
      ),
  });
  const originalOverview = info.overview;
  info.overview = () =>
    originalOverview() +
    sec(
      "statistics",
      "ข้อมูลพื้นฐานจากเอกสารจังหวัด",
      facts([
        ["พื้นที่", "20,107.057 ตารางกิโลเมตร"],
        ["อำเภอ", "25"],
        ["ตำบล", "204 (ตามข้อมูล พ.ศ. 2563)"],
        ["หมู่บ้าน", "2,066 (ตามข้อมูล พ.ศ. 2563)"],
      ]) +
        source(stat, "จังหวัดเชียงใหม่ — ข้อมูล พ.ศ. 2563") +
        '<p class="muted">จำนวนตำบลและหมู่บ้านเป็นข้อมูลตามปีอ้างอิง ไม่ใช่ทะเบียนปัจจุบัน</p>',
    );
  const navGroups = [
    {
      id: "province",
      label: "ข้อมูลจังหวัด",
      items: [
        ["overview", "ข้อมูลทั่วไป"],
        ["history", "ประวัติจังหวัด"],
        ["motto", "คำขวัญ"],
        ["summary", "บรรยายสรุปจังหวัด"],
        ["governor", "ผู้บริหารจังหวัด"],
      ],
    },
    {
      id: "symbols",
      label: "สัญลักษณ์ประจำจังหวัด",
      items: [
        ["seal", "ตราสัญลักษณ์"],
        ["flag", "ธงประจำจังหวัด"],
        ["flower", "ดอกไม้ประจำจังหวัด"],
        ["tree", "ต้นไม้ประจำจังหวัด"],
        ["song", "เพลงประจำจังหวัด"],
      ],
    },
    {
      id: "local",
      label: "วิถีชีวิตและวัฒนธรรม",
      items: [
        ["culture", "วัฒนธรรมและประเพณี"],
        ["food", "อาหารพื้นเมือง"],
        ["souvenirs", "ของฝากประจำจังหวัด"],
      ],
    },
    {
      id: "explore",
      label: "สำรวจเชียงใหม่",
      items: [
        ["districts", "ข้อมูล 25 อำเภอ"],
        ["places", "สถานที่ท่องเที่ยว"],
        ["map", "แผนที่จังหวัดเชียงใหม่"],
        ["travel", "ข้อมูลการเดินทาง"],
        ["planner", "จัดทริปและงบประมาณ"],
      ],
    },
    {
      id: "about",
      label: "ข้อมูลเพิ่มเติม",
      items: [
        ["related", "เว็บไซต์ที่เกี่ยวข้อง"],
        ["sources", "แหล่งข้อมูล"],
        ["author", "ผู้จัดทำ"],
      ],
    },
  ];
  const allNav = [["home", "หน้าแรก"], ...navGroups.flatMap((g) => g.items)];
  const openedGroups = new Map();
  const iconSearch =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
  let homeFilter = "all";
  function homeLinks(g) {
    return `<ul class="article-links">${g.items.map(([k, t]) => `<li><a href="#${k}"><span>${E(t)}</span><span class="link-arrow">›</span></a></li>`).join("")}</ul>`;
  }
  home = function () {
    return `<div class="home-intro" id="top"><img src="assets/img/logo.svg" alt="โลโก้เชียงใหม่ Atlas"><h1>สารานุกรมจังหวัดเชียงใหม่</h1><p class="lead">คู่มืออ้างอิงข้อมูลจังหวัด ประวัติศาสตร์ วัฒนธรรม สถานที่ท่องเที่ยว และข้อมูลทั้ง 25 อำเภอ</p>${searchForm()}<div class="home-filter"><span>กรองตามหมวดหมู่:</span>${[["all", "ทั้งหมด"], ...navGroups.map((g) => [g.id, g.label])].map(([k, t]) => `<button class="filter-pill ${homeFilter === k ? "active" : ""}" data-home-filter="${k}" aria-pressed="${homeFilter === k}">${E(t)}</button>`).join("")}</div></div><div class="home-overview"><h2>ข้อมูลและเรื่องราวของเชียงใหม่</h2><p class="muted">25 อำเภอ · ${all.length} สถานที่แนะนำ · ${foods.length} อาหารพื้นเมือง</p></div>${navGroups
      .filter((g) => homeFilter === "all" || homeFilter === g.id)
      .map((g) => sec("home-" + g.id, E(g.label), homeLinks(g)))
      .join(
        "",
      )}<div class="notice">เว็บไซต์รวบรวมข้อมูลเพื่อการเรียนรู้และการเดินทาง ไม่ใช่เว็บไซต์ราชการ โปรดตรวจสอบข้อมูลที่เปลี่ยนแปลงได้จากหน่วยงานเจ้าของข้อมูล</div>`;
  };
  function route() {
    try {
      return decodeURIComponent(location.hash.slice(1) || "home").split("/");
    } catch {
      return ["home"];
    }
  }
  function nav() {
    const [page, id] = route();
    const a = (k, t, href = k, active = page === k) =>
      `<a class="navlink ${active ? "active" : ""}" ${active ? 'aria-current="page"' : ""} href="#${href}">${E(t)}</a>`;
    const side = $("nav");
    const last = $("sidebar").scrollTop;
    side.innerHTML =
      a("home", "หน้าแรก") +
      navGroups
        .map((g) => {
          const active =
            g.items.some(([k]) => k === page) ||
            (g.id === "explore" && ["district", "place"].includes(page));
          return `<details class="navgroup" data-nav-group="${g.id}" ${active || openedGroups.get(g.id) !== false ? "open" : ""}><summary>${E(g.label)}<span class="chevron"></span></summary><div class="navchildren">${g.items.map(([k, t]) => (k === "districts" ? `<details class="district-nav" data-nav-group="district-list" ${page === "district" || openedGroups.get("district-list") === true ? "open" : ""}><summary>${E(t)}<span class="chevron"></span></summary><div class="navchildren">${a("districts", "รายชื่อทั้งหมด")}${D.map((d) => a("district", d.name, "district/" + d.id, page === "district" && id === d.id)).join("")}</div></details>` : a(k, t))).join("")}</div></details>`;
        })
        .join("");
    $("sidebar").scrollTop = last;
    side
      .querySelectorAll("details")
      .forEach((el) =>
        el.addEventListener("toggle", () =>
          openedGroups.set(el.dataset.navGroup, el.open),
        ),
      );
  }
  function appendNavigation(page, id) {
    if (page === "home") return;
    let key =
      page === "district" ? "districts" : page === "place" ? "places" : page;
    let i = allNav.findIndex((x) => x[0] === key);
    if (i < 0) return;
    let prev = allNav[i - 1],
      next = allNav[i + 1];
    let parent = navGroups.find((g) => g.items.some((x) => x[0] === key));
    const crumb = main.querySelector(".crumb");
    if (crumb && parent)
      crumb.innerHTML = `<a href="#home">หน้าแรก</a><span class="crumb-chevron">›</span><span>${E(parent.label)}</span><span class="crumb-chevron">›</span><span>${E(main.querySelector("h1").textContent)}</span>`;
    const related =
      page === "districts"
        ? D.map((d) => ["district/" + d.id, "อำเภอ" + d.name])
        : [];
    if (related.length)
      main.insertAdjacentHTML(
        "beforeend",
        `<section class="section" id="subtopics"><h2>หัวข้อย่อยในหมวดข้อมูลอำเภอ</h2><p class="muted">${related.length} หัวข้อ</p><ul class="article-links">${related.map(([k, t], n) => `<li><a href="#${k}"><span><small class="index-number">${String(n + 1).padStart(2, "0")}</small>${E(t)}</span><span class="link-arrow">›</span></a></li>`).join("")}</ul></section>`,
      );
    main.insertAdjacentHTML(
      "beforeend",
      `<div class="page-navigation">${prev ? `<a href="#${prev[0]}"><small>‹ หน้าก่อนหน้า</small><strong>${E(prev[1])}</strong></a>` : "<span></span>"}${next ? `<a class="next" href="#${next[0]}"><small>หน้าถัดไป ›</small><strong>${E(next[1])}</strong></a>` : ""}</div>`,
    );
  }
  function total() {
    let el = $("total");
    if (!el) return;
    let sum = ["transport", "food", "stay", "other"].reduce(
        (s, k) => s + Number(budget[k] || 0),
        0,
      ),
      people = Math.max(1, budget.people || 1),
      days = Math.max(1, budget.days || 1);
    el.textContent = `รวม ${sum.toLocaleString("th-TH")} บาท · ต่อคน ${(sum / people).toLocaleString("th-TH", { maximumFractionDigits: 2 })} บาท · เฉลี่ยต่อคนต่อวัน ${(sum / people / days).toLocaleString("th-TH", { maximumFractionDigits: 2 })} บาท`;
  }
  function render(scroll = true) {
    let [page, id] = route();
    nav();
    let d = D.find((d) => d.id === id),
      p = all.find((p) => p.id === id);
    main.innerHTML =
      page === "home"
        ? home()
        : page === "districts"
          ? districts()
          : page === "district" && d
            ? district(d)
            : page === "places"
              ? places()
              : page === "place" && p
                ? detail(p)
                : page === "planner"
                  ? planner()
                  : info[page]
                    ? info[page]()
                    : head("ไม่พบหน้า") +
                      '<a class="btn" href="#home">กลับหน้าแรก</a>';
    appendNavigation(page, id);
    document.body.classList.toggle("is-home", page === "home");
    $("toc").innerHTML =
      [...main.querySelectorAll("section[id]")]
        .map(
          (s) =>
            `<a href="#${E(s.id)}" data-scroll="${E(s.id)}">${E(s.querySelector("h2").textContent)}</a>`,
        )
        .join("") || "<span>ภาพรวม</span>";
    document.title =
      (main.querySelector("h1")?.textContent || "หน้าแรก") +
      " | CHIANG MAI ATLAS";
    total();
    if (scroll) window.scrollTo(0, 0);
    menu(false);
  }
  function menu(on) {
    document.body.classList.toggle("menu-open", on);
    $("scrim").hidden = !on;
    $("menu").setAttribute("aria-expanded", on);
  }
  function theme(t) {
    document.body.dataset.theme = t;
    $("theme").innerHTML =
      t === "light"
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></svg>';
    $("theme").setAttribute("title", "สลับธีมสีหน้าเว็บ");
    set("cm_atlas_theme", t);
  }
  function scale() {
    document.body.style.setProperty(
      "--scale",
      innerWidth >= 1100
        ? String(document.documentElement.clientWidth / 1920)
        : "1",
    );
  }
  function matches(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return [
      ...D.filter((d) => (d.name + " " + d.en).toLowerCase().includes(q)).map(
        (d) => [d.name, "district/" + d.id, "อำเภอ"],
      ),
      ...all
        .filter((p) => (p.name + " " + p.district).toLowerCase().includes(q))
        .map((p) => [p.name, "place/" + p.id, p.district]),
      ...foods
        .filter((f) => f[0].includes(q))
        .map((f) => [f[0], "food", "อาหาร"]),
      ...allNav
        .filter((x) => x[1].includes(q))
        .map(([k, t]) => [t, k, "สารานุกรม"]),
    ].slice(0, 8);
  }
  document.addEventListener("input", (e) => {
    if (e.target.id === "searchInput") {
      let r = matches(e.target.value),
        el = $("suggestions");
      el.hidden = !r.length;
      el.innerHTML = r
        .map(
          ([n, u, s]) =>
            `<a href="#${u}">${E(n)} <small class="muted">· ${E(s)}</small></a>`,
        )
        .join("");
    }
    if (e.target.dataset.budget) {
      let k = e.target.dataset.budget;
      budget[k] = Math.max(
        ["people", "days"].includes(k) ? 1 : 0,
        Number(e.target.value) || 0,
      );
      set("cm_atlas_budget", budget);
      total();
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id === "searchForm") {
      e.preventDefault();
      let q = $("searchInput").value.trim();
      if (!q) return;
      let r = matches(q);
      if (r.length) location.hash = r[0][1];
      else {
        query = q;
        category = "ทั้งหมด";
        location.hash = "places";
      }
    }
    if (e.target.id === "placeSearch") {
      e.preventDefault();
      query = $("placeQuery").value.trim();
      render(false);
    }
  });
  document.addEventListener("click", async (e) => {
    let b = e.target.closest("button,[data-scroll]");
    if (!b) return;
    if (b.dataset.scroll) {
      e.preventDefault();
      $(b.dataset.scroll)?.scrollIntoView();
      return;
    }
    if (b.dataset.homeFilter) {
      homeFilter = b.dataset.homeFilter;
      render(false);
    }
    if (b.dataset.group) {
      group = b.dataset.group;
      render(false);
    }
    if (b.dataset.cat) {
      category = b.dataset.cat;
      render(false);
    }
    if (b.dataset.add) {
      if (!plan.includes(b.dataset.add)) {
        plan.push(b.dataset.add);
        set("cm_atlas_plan", plan);
      }
      b.textContent = "เพิ่มแล้ว";
    }
    if (b.dataset.remove) {
      plan = plan.filter((x) => x !== b.dataset.remove);
      set("cm_atlas_plan", plan);
      render(false);
    }
    if (b.dataset.move !== undefined) {
      let i = Number(b.dataset.move),
        j = i + Number(b.dataset.direction);
      if (j >= 0 && j < plan.length) {
        [plan[i], plan[j]] = [plan[j], plan[i]];
        set("cm_atlas_plan", plan);
        render(false);
      }
    }
    if (b.dataset.action === "copy") {
      try {
        await navigator.clipboard.writeText(location.href);
        b.textContent = "คัดลอกแล้ว";
      } catch {
        window.prompt("คัดลอกลิงก์", location.href);
      }
    }
    if (b.dataset.action === "export") {
      let text = [
          "แผนเที่ยวเชียงใหม่",
          ...plan.map(
            (id, i) => `${i + 1}. ${all.find((p) => p.id === id).name}`,
          ),
          $("total")?.textContent,
        ].join("\n"),
        a = document.createElement("a"),
        u = URL.createObjectURL(
          new Blob([text], { type: "text/plain;charset=utf-8" }),
        );
      a.href = u;
      a.download = "chiang-mai-trip.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }
  });
  document.querySelector(".header-search").addEventListener("click", (e) => {
    if (route()[0] === "home") {
      e.preventDefault();
      $("searchInput")?.focus();
    }
  });
  function setSnow(enabled) {
    document.body.dataset.snow = enabled ? "on" : "paused";
    $("snowToggle").setAttribute("aria-pressed", String(enabled));
    $("snowToggle").title = enabled ? "ปิดหิมะตก" : "เปิดหิมะตก";
    set("cm_atlas_snow_v3", enabled ? "on" : "paused");
  }
  setSnow(get("cm_atlas_snow_v3", "on") !== "paused");
  $("snowToggle").onclick = () => setSnow(document.body.dataset.snow !== "on");
  $("theme").onclick = () =>
    theme(document.body.dataset.theme === "light" ? "dark" : "light");
  $("menu").onclick = () =>
    menu(!document.body.classList.contains("menu-open"));
  $("scrim").onclick = () => menu(false);
  $("backTop").onclick = (e) => {
    e.preventDefault();
    scrollTo(0, 0);
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu(false);
  });
  addEventListener("hashchange", () => render());
  addEventListener("resize", scale, { passive: true });
  theme(get("cm_atlas_theme", "light") === "dark" ? "dark" : "light");
  scale();
  render();
})();
