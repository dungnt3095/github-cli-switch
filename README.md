# GitHub CLI Switch

**Tiếng Việt** · [English](README.en.md)

Ứng dụng desktop để chuyển qua lại nhiều tài khoản GitHub và quản lý repository bằng [GitHub CLI](https://cli.github.com), cho Linux, Windows và macOS. Miễn phí, mã nguồn mở theo [giấy phép MIT](LICENSE).

## Tính năng

- **Nhiều tài khoản:** đăng nhập ngay trong app, chuyển tài khoản bằng một nút, lưu `user.name` / `user.email` riêng cho từng tài khoản, xoá tài khoản khỏi máy.
- **Repository:** tìm, lọc, ghim; clone về thư mục tự chọn; mở thư mục, mở bằng VS Code; xoá bản clone (chuyển vào Thùng rác, có cảnh báo nếu còn thay đổi chưa push).
- **Làm việc với code:** lịch sử commit kèm đồ thị nhánh, diff có số dòng, stage/commit/amend, nhánh, stash, tag, remote, fetch/pull/push.
- **Xem code:** cây thư mục, tìm file, nội dung có số dòng và tô màu cú pháp, xem trước markdown.
- **GitHub:** xem Pull Request, Issue, Release; theo dõi từng bước của một lượt chạy Actions và xem log lỗi.
- **Tìm nhanh:** Ctrl+K để tìm repo, nhánh, commit.
- **Tạo repo mới:** tạo repo trống, hoặc đưa một thư mục có sẵn trên máy lên GitHub. App báo trước số file sẽ đẩy và cảnh báo file trông như chứa bí mật (`.env`, khoá riêng...).
- **Lệnh gh:** danh sách lệnh kèm mô tả, điền sẵn repo đang chọn, chạy ngay trong app.
- **Terminal tích hợp:** Git Bash / shell ngay trong thư mục của repo, kéo chỉnh được chiều cao.
- **Tự cập nhật:** khi mở app, nếu có bản mới thì phải cập nhật rồi mới dùng tiếp. Bản `.deb` và Windows cài ngay trong app; bản khác mở trang tải.
- **Khung làm việc:** PR và issue đang mở của bạn trên mọi repo, Snippets, luật tự chuyển tài khoản theo thư mục, trang tài khoản (xác thực, khoá, tổ chức).
- **Tài khoản cá nhân:** sửa hồ sơ, xem email, quản lý khoá SSH/GPG trên GitHub, cấp thêm quyền cho token của gh.
- **Cài đặt:** danh tính theo tài khoản, sửa git config toàn cục, quản lý khoá SSH, chọn thao tác mặc định (pull rebase, stash khi chuyển nhánh, hỏi trước khi push, tự fetch), giao diện và phiên bản công cụ.
- **Quản lý repo (theo đúng quyền GitHub):** thông tin chung và chế độ hiển thị, người cộng tác, bảo vệ nhánh, environments và lịch sử triển khai, secrets/variables, deploy keys, webhooks, Actions, Pages, bảo mật, chuyển chủ và xoá repo; danh tính và remote của bản clone.
- **Hai ngôn ngữ:** Tiếng Việt và English.

## Cài đặt

Bản phát hành nằm ở `dungnt3095/github-cli-switch`. Có thể tải bộ cài trực tiếp ở trang **Releases**, hoặc cài bằng lệnh (script cài luôn `git` và `gh` nếu thiếu).

**Ubuntu / Debian**

```bash
curl -fsSL https://raw.githubusercontent.com/dungnt3095/github-cli-switch/main/scripts/install.sh | sudo REPO=dungnt3095/github-cli-switch bash
```

**macOS** (cần [Homebrew](https://brew.sh))

```bash
curl -fsSL https://raw.githubusercontent.com/dungnt3095/github-cli-switch/main/scripts/install.sh | REPO=dungnt3095/github-cli-switch bash
```

**Windows** (PowerShell, cần `winget`)

```powershell
$env:REPO="dungnt3095/github-cli-switch"; irm https://raw.githubusercontent.com/dungnt3095/github-cli-switch/main/scripts/install.ps1 | iex
```

| Hệ điều hành     | File trong Releases                                |
| ---------------- | -------------------------------------------------- |
| Ubuntu, Debian   | `.deb`                                             |
| Fedora, openSUSE | `.rpm` (cần kho chính thức của gh)                 |
| Linux khác       | `.AppImage` (tự cài `git`, `gh`)                   |
| Windows          | `-setup.exe`                                       |
| macOS            | `.dmg` (`aarch64` cho chip Apple, `x64` cho Intel) |

> Bộ cài chưa ký số. Windows SmartScreen sẽ cảnh báo (**More info → Run anyway**). macOS sẽ chặn file `.dmg` tải bằng trình duyệt (**System Settings → Privacy & Security → Open Anyway**).

Cài từ file `.deb` đã build trên máy: `sudo ./scripts/install.sh đường-dẫn.deb`

## Phát triển

Cần [Node.js](https://nodejs.org) 22.18 trở lên, [Rust](https://rustup.rs), `git`, `gh` và [thư viện của Tauri](https://tauri.app/start/prerequisites/). Trên Ubuntu:

```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev patchelf
```

```bash
npm ci
npm run dev       # chạy bản phát triển
npm run build     # đóng gói cho hệ điều hành đang dùng
npm run check     # format, lint, kiểm tra kiểu, test
npm run audit     # tìm thư viện có lỗ hổng (cần cargo-audit)
npm run outdated  # xem bản cập nhật
```

Bộ cài của hệ nào phải build trên hệ đó, nên việc đóng gói cả 3 do GitHub Actions làm.

## CI/CD

| File                                 | Việc làm                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`           | Kiểm tra trên Linux, Windows, macOS mỗi lần push vào `main` và mỗi pull request       |
| `.github/workflows/dependencies.yml` | Hằng tuần: quét lỗ hổng npm và Rust, liệt kê bản mới, đối chiếu danh sách lệnh với gh |
| `.github/dependabot.yml`             | Tự mở pull request nâng cấp thư viện                                                  |
| `.github/workflows/release.yml`      | Đẩy tag `v*` để build bộ cài vào bản nháp Release (script phát hành sẽ publish)       |

Phát hành một phiên bản: commit xong code, rồi chạy:

```bash
npm run release -- 0.8.0
```

Script đổi số phiên bản, chạy `npm run check`, commit, push, đợi CI xanh, đẩy tag `v0.8.0`, đợi build xong rồi **publish Release công khai**. Người dùng cập nhật bằng cách chạy lại lệnh cài.

## Cấu trúc

```
src/                giao diện React + shadcn
  components/       các khung và hộp thoại
  hooks/            trạng thái và xử lý
  lib/              gọi backend, terminal, lưu trữ
  locales/{vi,en}/  bản dịch
  data/commands/    danh sách lệnh gh
src-tauri/core/     logic Rust: tài khoản, git, repo, terminal
src-tauri/src/      lệnh Tauri nối giao diện với core
scripts/            script cài đặt
test/               test
```

Mỗi file mã nguồn tối đa 150 dòng. Chữ hiển thị phải nằm trong `locales`; test sẽ báo lỗi nếu viết cứng.
