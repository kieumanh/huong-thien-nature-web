const studioAssets = "__STUDIO_ASSETS__";
const studioVersion = studioAssets.split("/").pop();
const demoMode = /^\/demo\/?$/.test(location.pathname);
const newReadUrl = publishedUrl;
publishedUrl = post => demoMode ? newReadUrl(post)
  : "/read/" + encodeURIComponent(post.locale) + "/" + encodeURIComponent(post.slug);

function saveDownload(blob, filename, output) {
  const href = URL.createObjectURL(blob);
  const anchor = output || document.createElement("a");
  if (output?.hasAttribute("href")) URL.revokeObjectURL(output.href);
  anchor.href = href;
  anchor.download = filename;
  anchor.hidden = false;
  if (!output) document.body.append(anchor);
  anchor.click();
  if (!output) {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60_000);
  }
}

downloadArticles = async (ids, format = "zip") => {
  if (!ids.length) return;
  if (demoMode) {
    notify("Bạn có thể tải PDF hoặc DOCX của từng bài mẫu.");
    return;
  }
  const button = $("export-filter-zip");
  if (button?.disabled) return;
  if (button) button.disabled = true;
  try {
    const query = new URLSearchParams({ ids: ids.join(","), format });
    const response = await fetch("/api/studio/export-word?" + query);
    if (!response.ok) throw Error((await response.json().catch(() => null))?.error || "Không thể xuất bài. Vui lòng thử lại.");
    const name = response.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1];
    saveDownload(await response.blob(), name || "zen-studio.zip");
    notify("Gói bài viết đã sẵn sàng tải xuống.");
  } catch (error) {
    notify(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
};

function openArticleExport(source, selected) {
  if (state.view === "editor" && state.dirty) {
    notify("Lưu thay đổi trước khi xuất để lấy đúng nội dung vừa chỉnh.", true);
    return;
  }
  if (!selected?.id) {
    notify("Lưu bản thảo để bắt đầu xuất bài.", true);
    return;
  }

  const dialog = document.createElement("dialog");
  dialog.className = "studio-export-dialog";
  dialog.setAttribute("aria-labelledby", "studio-export-title");
  dialog.innerHTML = '<header><div><h2 id="studio-export-title">Xuất bài viết</h2>' +
    '<p class="studio-export-name"></p></div><button class="btn studio-export-close" type="button" aria-label="Đóng" autofocus>×</button></header>' +
    '<div class="studio-export-files"><button class="btn" type="button" data-format="pdf" disabled>PDF</button>' +
    '<button class="btn" type="button" data-format="docx" disabled>Word (.docx)</button></div>' +
    '<a class="studio-export-download" hidden></a>' +
    '<section class="studio-export-link" hidden><h3>Liên kết chia sẻ</h3>' +
    '<div class="studio-export-link-row"><input aria-label="Liên kết chia sẻ" readonly>' +
    '<button class="btn" type="button" data-copy-link>Sao chép</button></div>' +
    '<a target="_blank" rel="noopener noreferrer">Mở bài trên web ↗</a></section>' +
    '<p class="studio-export-note"></p><p class="studio-export-status" role="status" aria-live="polite">Đang tải bài viết…</p>';
  const title = dialog.querySelector(".studio-export-name");
  const link = dialog.querySelector(".studio-export-link");
  const input = link.querySelector("input");
  const copy = link.querySelector("[data-copy-link]");
  const note = dialog.querySelector(".studio-export-note");
  const status = dialog.querySelector(".studio-export-status");
  const fileLink = dialog.querySelector(".studio-export-download");
  const buttons = [...dialog.querySelectorAll("[data-format]")];
  title.textContent = selected.title;
  dialog.querySelector(".studio-export-close").onclick = () => dialog.close();
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (fileLink.hasAttribute("href")) URL.revokeObjectURL(fileLink.href);
    dialog.remove();
    if (source?.isConnected) source.focus();
  }, { once: true });

  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(input.value);
      status.textContent = "Đã sao chép liên kết.";
    } catch {
      input.focus();
      input.select();
      input.setSelectionRange(0, input.value.length);
      status.textContent = "Đường dẫn đã được chọn để bạn sao chép.";
    }
  };

  document.body.append(dialog);
  dialog.showModal();

  (async () => {
    try {
      const post = demoMode ? selected : (await api("/api/studio/export-post?id=" + encodeURIComponent(selected.id))).post;
      if (!dialog.open) return;
      title.textContent = post.title;
      if (post.share_path) {
        input.value = new URL(post.share_path, location.origin).href;
        link.querySelector("a").href = input.value;
        link.hidden = false;
      } else {
        note.textContent = demoMode ? "Bài mẫu có thể tải xuống. Liên kết công khai dành cho bài đã xuất bản trong tài khoản thật."
          : "Xuất bản bài viết để có liên kết chia sẻ.";
      }
      for (const button of buttons) {
        button.disabled = false;
        button.onclick = async () => {
          buttons.forEach(item => { item.disabled = true; });
          status.textContent = "Đang tạo tài liệu…";
          try {
            const { buildArticleFile } = await import(studioAssets + "/article-export.js");
            const file = await buildArticleFile(post, button.dataset.format);
            if (!dialog.open) return;
            fileLink.textContent = "Tải lại tệp " + (button.dataset.format === "pdf" ? "PDF" : "Word");
            saveDownload(file.blob, file.filename, fileLink);
            status.textContent = file.missingImages
              ? "Đã tạo tài liệu. " + file.missingImages + " ảnh chưa tải được hoặc vượt giới hạn ảnh của một lần xuất."
              : "Tài liệu đã sẵn sàng tải xuống.";
          } catch {
            status.textContent = "Không thể tạo tài liệu. Vui lòng thử lại.";
          } finally {
            if (dialog.open) buttons.forEach(item => { item.disabled = false; });
          }
        };
      }
      status.textContent = "";
    } catch (error) {
      if (dialog.open) status.textContent = error.message;
    }
  })();
}

function addExportButton(button, post) {
  if (!post || post.deleted_at) return;
  const exportButton = document.createElement("button");
  exportButton.type = "button";
  exportButton.className = "btn small post-export";
  exportButton.setAttribute("aria-haspopup", "dialog");
  exportButton.textContent = "Xuất bài";
  exportButton.onclick = () => openArticleExport(exportButton, post);
  button.insertAdjacentElement("afterend", exportButton);
}

renderPostExports = function () {
  const target = $("posts-body");
  target?.querySelectorAll("button[data-edit]").forEach(button =>
    addExportButton(button, state.posts.find(post => post.id === button.dataset.edit))
  );
};

const studioShowCards = editionCards;
editionCards = function () {
  studioShowCards();
  $("posts-body")?.querySelectorAll(".ed-cover-actions [data-open]").forEach(button =>
    addExportButton(button, state.posts.find(post => post.id === button.dataset.open))
  );
};

const studioRenderEditor = renderEditor;
renderEditor = function () {
  studioRenderEditor();
  const version = $("editorframe").querySelector(".mini-version");
  if (version) version.textContent = "ZEN STUDIO · " + studioVersion;
  $("ed-title").setAttribute("aria-label", "Tiêu đề bài viết");
  $("ed-excerpt").setAttribute("aria-label", "Lời dẫn");
  const button = $("ed-word");
  button.id = "ed-export";
  button.disabled = false;
  button.setAttribute("aria-label", "Xuất bài viết");
  button.setAttribute("aria-haspopup", "dialog");
  button.innerHTML = natureSvg("download") + "<span>Xuất bài</span>";
  button.onclick = () => openArticleExport(button, state.editOriginal);
  const copy = $("ed-copy-link");
  if (copy) {
    copy.setAttribute("aria-haspopup", "dialog");
    copy.textContent = "Liên kết chia sẻ";
    copy.onclick = () => openArticleExport(copy, state.editOriginal);
  }
  setStudioNavigation(false);
};

savePost = async function (status, skipConfirmation = false) {
  if (state.view !== "editor" || state.loading) return;
  readEditor();
  const post = { ...state.draft, status };
  if (!post.title.trim() || !post.slug) {
    notify("Vui lòng nhập tiêu đề và đường dẫn bài viết.", true);
    return;
  }
  if (status === "published" && !skipConfirmation && !confirm("Xuất bản bài viết này ngay?")) return;
  const frame = $("editorframe");
  state.loading = true;
  frame.inert = true;
  frame.setAttribute("aria-busy", "true");
  try {
    const { post: saved } = await api("/api/posts", bodyJSON(post));
    state.posts = [saved, ...state.posts.filter(item => item.id !== saved.id)];
    state.draft = { ...saved };
    state.editOriginal = saved;
    state.preview = false;
    state.dirty = false;
    renderEditor();
    notify(status === "published" ? "Đã xuất bản thành công." : "Đã lưu bản nháp.");
    api("/api/studio/dashboard").then(stats => { state.stats = stats; }).catch(() => {});
  } catch (error) {
    notify(error.message, true);
  } finally {
    frame.inert = false;
    frame.removeAttribute("aria-busy");
    state.loading = false;
  }
};

const studioDashboard = showDashboard;
showDashboard = function () {
  studioDashboard();
  const content = $("content");
  const header = content.querySelector(".page-head");
  header?.querySelector(".btn")?.remove();
  const hero = content.querySelector(".ed-hero");
  const welcome = hero?.querySelector("h2");
  if (!welcome) return;
  hero.querySelector(".ed-kicker")?.remove();
  welcome.querySelector("span")?.remove();
  const intro = hero.querySelector("p");
  if (intro) intro.textContent = "Tiếp tục bản thảo hoặc bắt đầu một bài viết mới.";
  const picture = hero.querySelector(".ed-hero-art");
  picture.innerHTML = '<img src="https://huongthiennature.com/media/journey/sunset-lake-path-640.webp" alt="" width="640" height="853" decoding="async">';
};

const menuToggle = $("mobile-menu");
const studioSidebar = $("sidebar");
const mobileNav = matchMedia("(max-width: 960px)");
const navigationBackdrop = document.createElement("div");
const closeNavigation = document.createElement("button");
navigationBackdrop.className = "studio-nav-backdrop";
navigationBackdrop.hidden = true;
navigationBackdrop.setAttribute("aria-hidden", "true");
studioSidebar.after(navigationBackdrop);
studioSidebar.querySelector(".logo").insertAdjacentElement("afterend", closeNavigation);
closeNavigation.className = "btn studio-nav-close";
closeNavigation.type = "button";
closeNavigation.setAttribute("aria-label", "Đóng menu");
closeNavigation.textContent = "×";
menuToggle.setAttribute("aria-controls", "sidebar");
menuToggle.setAttribute("aria-expanded", "false");
menuToggle.innerHTML = '<span aria-hidden="true">☰</span>';

const sidebarActions = document.createElement("div");
sidebarActions.className = "studio-sidebar-actions";
sidebarActions.innerHTML = '<a class="btn" href="https://huongthiennature.com/vi/" target="_blank" rel="noopener noreferrer">Website chính ↗</a>' +
  '<button type="button" class="btn">Đăng xuất</button>';
sidebarActions.querySelector("button").onclick = () => { setStudioNavigation(false); $("logout").click(); };
studioSidebar.append(sidebarActions);

function setStudioNavigation(visible, returnFocus = false) {
  const open = visible && mobileNav.matches;
  const main = $("studio").querySelector(".main");
  studioSidebar.classList.toggle("open", open);
  navigationBackdrop.hidden = !open;
  document.body.classList.toggle("studio-nav-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
  studioSidebar.inert = mobileNav.matches && !open;
  main.inert = open;
  if (open) closeNavigation.focus();
  else if (returnFocus && mobileNav.matches) menuToggle.focus();
}
menuToggle.onclick = () => setStudioNavigation(!studioSidebar.classList.contains("open"));
closeNavigation.onclick = () => setStudioNavigation(false, true);
navigationBackdrop.onclick = () => setStudioNavigation(false, true);
mobileNav.addEventListener("change", () => setStudioNavigation(false));
document.addEventListener("keydown", event => {
  if (!studioSidebar.classList.contains("open")) return;
  if (event.key === "Escape") {
    event.preventDefault();
    setStudioNavigation(false, true);
  } else if (event.key === "Tab") {
    const controls = [...studioSidebar.querySelectorAll("button, a[href]")].filter(element => element.offsetWidth);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
setStudioNavigation(false);

const studioRenderPage = render;
render = function () {
  const hadNavigation = studioSidebar.classList.contains("open") || document.body.classList.contains("studio-nav-open");
  setStudioNavigation(false);
  studioRenderPage();
  studioSidebar.querySelectorAll("[data-view]").forEach(button => {
    if (button.dataset.view === state.view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const heading = $("content").querySelector("h1");
  if (hadNavigation && heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
};

const studioAppPage = appPage;
appPage = function () {
  studioAppPage();
  const version = studioSidebar.querySelector(".side-foot small");
  if (version) version.textContent = "ZEN STUDIO · " + studioVersion;
  const brand = studioSidebar.querySelector(".logo small");
  if (brand) brand.textContent = "Hương Thiền Nature";
};

changes.unshift({
  version: studioVersion,
  date: "01/12/2026",
  title: "Living Zen · Giao diện và xuất bài",
  points: [
    "Đồng bộ màu sắc, chữ và hình ảnh với Hương Thiền Nature.",
    "Tối ưu menu, danh sách và trình biên tập trên điện thoại, tablet.",
    "Tải PDF hoặc Word. Sao chép liên kết chia sẻ cho bài đã xuất bản."
  ]
});
