(() => {
  "use strict";
  const wrap = document.querySelector("#community-news-ribbon");
  if (!wrap) return;
  const fallback = document.querySelector("#community-news-empty");
  const stage = wrap.querySelector(".news-stage");
  const controls = wrap.querySelector(".news-controls");
  const count = wrap.querySelector(".news-count");
  const status = wrap.querySelector("[role=status]");
  const play = wrap.querySelector('[data-action="play"]');
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  };
  function safeLink(value) {
    if (typeof value !== "string") return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch { return ""; }
  }

  function instagramPost(value) {
    const safe = safeLink(value);
    if (!safe) return "";
    const url = new URL(safe);
    if (!["instagram.com","www.instagram.com"].includes(url.hostname) || url.port) return "";
    const match = url.pathname.match(/^\/(?:[A-Za-z0-9_.]+\/)?(p|reel)\/([A-Za-z0-9_-]{5,40})\/?$/);
    return match ? "https://www.instagram.com/" + match[1] + "/" + match[2] + "/embed/" : "";
  }
  function instagramStories(value) {
    const safe = safeLink(value);
    if (!safe) return "";
    const url = new URL(safe);
    if (!["instagram.com","www.instagram.com"].includes(url.hostname) || url.port) return "";
    const match = url.pathname.match(/^\/([A-Za-z0-9_.]{1,30})\/?$/);
    return match ? "https://www.instagram.com/stories/" + match[1] + "/" : "";
  }
  const clean = (x, max) => typeof x === "string" ? x.trim().slice(0, max) : "";
  function normalize(data) {
    return (Array.isArray(data.organizations) ? data.organizations : []).slice(0,60).flatMap(org => {
      if (!org || typeof org !== "object") return [];
      const id = clean(org.id, 80), name = clean(org.name, 120), profile = safeLink(org.profileUrl);
      const updates = (Array.isArray(org.updates) ? org.updates : []).slice(0,30).flatMap(post => {
        if (!post || typeof post !== "object") return [];
        const url = safeLink(post.url), title = clean(post.title,150), summary = clean(post.summary,350);
        const date = /^\d{4}-\d\d-\d\d$/.test(post.date) && Number.isFinite(Date.parse(post.date)) && new Date(post.date).toISOString().slice(0,10) === post.date ? post.date : "";
        return url && title && summary && date ? [{url,title,summary,date}] : [];
      }).sort((a,b) => b.date.localeCompare(a.date));
      return id && name && profile && updates.length ? [{id,name,profile,area:clean(org.area,60),post:updates[0]}] : [];
    }).filter((org,i,list)=>list.findIndex(x=>x.id===org.id)===i).sort((a,b)=>b.post.date.localeCompare(a.post.date));
  }
  function start(list) {
    const n = list.length;
    if (!n) return;
    let current = 0, timer, hover = false, focused = false, visible = !("IntersectionObserver" in window), touch = null;
    let auto = !motion.matches;
    const go = i => (i + n) % n;
    const dateFmt = new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
    function card(i, kind) {
      const {name,area,post,profile} = list[i];
      const main = kind === "main";
      const node = element("article","news-card news-card--"+kind);
      if (!main) node.setAttribute("aria-hidden","true");
      else {
        node.setAttribute("aria-roledescription","slide");
        node.setAttribute("aria-label",(i+1)+" of "+n);
      }
      node.append(element("p","news-meta",[name,area].filter(Boolean).join(" · ")),element("h3","",post.title));
      if (main) {
        const time = element("time","news-meta",dateFmt.format(new Date(post.date)));
        time.dateTime = post.date;
        const source = element("a","","Original post");
        source.href = post.url;
        const account = element("a","","Organization profile");
        account.href = profile;
        const links = element("div","news-links");
        links.append(source,account);
        const storyURL = instagramStories(profile);
        if (storyURL) {
          const story = element("a","","Stories on Instagram");
          story.href = storyURL;
          links.append(story);
        }
        node.append(time,element("p","",post.summary),links);
        const embedURL = instagramPost(post.url);
        if (embedURL) {
          const details = element("details","news-media");
          const toggle = element("summary","","Show original photo or video");
          details.append(toggle);
          details.addEventListener("toggle",()=>{
            if (!details.open || details.querySelector("iframe")) return;
            auto=false;
            schedule();
            const frame = element("iframe","news-instagram");
            frame.title = "Original Instagram post: " + post.title;
            frame.loading = "lazy";
            frame.referrerPolicy = "no-referrer";
            frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
            frame.src = embedURL;
            const hint = element("p","news-meta","If the media is unavailable here, use Original post above.");
            details.append(frame,hint);
          });
          node.append(details);
        }
      }
      return node;
    }
    function render(announce) {
      const nodes = [];
      if (n > 1) nodes.push(card(go(current-1),"prev"));
      nodes.push(card(current,"main"));
      if (n > 2) nodes.push(card(go(current+1),"next"));
      stage.replaceChildren(...nodes);
      count.textContent = (current+1)+" / "+n;
      if (announce) status.textContent = "Update "+(current+1)+" of "+n+": "+list[current].name;
    }
    function schedule() {
      clearTimeout(timer);
      play.textContent = auto ? "Pause rotation" : "Play rotation";
      if (auto && visible && !hover && !focused && !document.hidden && n>1)
        timer = setTimeout(()=>{current=go(current+1);render(false);schedule();},7200);
    }
    function move(step) { auto=false; current=go(current+step);render(true);schedule(); }
    wrap.dataset.count = n;
    fallback.hidden = true;
    wrap.hidden = false;
    controls.hidden = n < 2;
    render(false);
    if (n < 2) return;
    controls.addEventListener("click", e => {
      const action = e.target.closest("button")?.dataset.action;
      if (action==="play") { auto=!auto;schedule(); }
      if (action==="back") move(-1);
      if (action==="next") move(1);
    });
    wrap.addEventListener("keydown",e=>{
      if (controls.contains(e.target) && (e.key==="ArrowLeft" || e.key==="ArrowRight")) {
        e.preventDefault();move(e.key==="ArrowRight"?1:-1);
      }
    });
    wrap.addEventListener("mouseenter",()=>{hover=true;schedule();});
    wrap.addEventListener("mouseleave",()=>{hover=false;schedule();});
    wrap.addEventListener("focusin",()=>{focused=true;schedule();});
    wrap.addEventListener("focusout",e=>{if(!wrap.contains(e.relatedTarget)){focused=false;schedule();}});
    stage.addEventListener("touchstart",e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
    stage.addEventListener("touchcancel",()=>{touch=null;},{passive:true});
    stage.addEventListener("touchend",e=>{
      if(!touch||!e.changedTouches.length)return;
      const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];
      touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);
    },{passive:true});
    document.addEventListener("visibilitychange",schedule);
    motion.addEventListener?.("change",e=>{if(e.matches)auto=false;schedule();});
    if ("IntersectionObserver" in window) new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;schedule();
    },{threshold:.25}).observe(stage);
    schedule();
  }
  fetch(new URL("community-news.json",document.currentScript.src),{cache:"no-cache"})
    .then(r=>{if(!r.ok)throw Error("News unavailable");return r.json();})
    .then(data=>start(normalize(data)))
    .catch(()=>{fallback.textContent="Community updates couldn’t load right now.";});
})();