# Xưởng Hoạt Hình, bản ứng dụng máy tính

Đây là vỏ Electron bọc quanh file `app/index.html` (chính là app bạn đang dùng trên claude.ai).
Khi chạy dưới dạng ứng dụng, không còn bị trình duyệt chặn: gọi được Gemini, OpenAI, ElevenLabs, Azure, Google TTS...
Cửa sổ riêng, có biểu tượng riêng, không thanh địa chỉ, và không bị làm chậm khi che hoặc thu nhỏ lúc đang xuất video.

## Cách 1: mở nhanh, không cài gì (vẫn dùng Chrome nhưng thành cửa sổ riêng)

- Windows: bấm đúp `Mo-nhanh-bang-Chrome.bat`.
- macOS / Linux: chạy `./mo-nhanh-bang-chrome.sh`.

## Cách 2: dựng thành file cài đặt bằng GitHub, không cần cài gì lên máy

1. Tạo một kho (repository) mới trên github.com, rồi tải toàn bộ thư mục này lên (giữ nguyên cả thư mục ẩn `.github`).
2. Vào tab **Actions**, chọn **Build desktop app**, bấm **Run workflow**.
3. Chờ khoảng 5 đến 10 phút. Mở lần chạy vừa xong, kéo xuống mục **Artifacts** và tải về:
   - `app-windows-latest`: bộ cài `.exe` và bản chạy thẳng (portable)
   - `app-macos-latest`: file `.dmg`
   - `app-ubuntu-latest`: file `.AppImage` và `.deb`

## Cách 3: dựng ngay trên máy của bạn

1. Cài Node.js bản 20 trở lên (nodejs.org).
2. Mở terminal trong thư mục này và chạy:
   ```
   npm install
   npm start          # chạy thử ứng dụng
   npm run dist:win   # dựng file cài đặt Windows (chạy trên Windows)
   npm run dist:mac   # dựng file .dmg (chạy trên máy Mac)
   npm run dist:linux # dựng AppImage và deb (chạy trên Linux)
   ```
3. Kết quả nằm trong thư mục `dist/`.

## Bối cảnh và ảnh AI minh họa

Thư viện có 24 bối cảnh dựng sẵn, trong đó có 4 ảnh vẽ tay bạn gửi. Tab Thư viện, mục Bối cảnh có khung **Tạo bối cảnh bằng AI** và **Bộ bối cảnh mẫu (34 cảnh)**: chọn Gemini Pro (cần khóa) hoặc Pollinations (miễn phí, không cần khóa), bấm "Tạo cả bộ" để AI vẽ cả bộ theo phong cách ảnh của bạn. Với Gemini Pro, app gửi kèm 4 ảnh mẫu để bắt chước nét vẽ. Chạy được trong bản ứng dụng này; trên trang claude.ai thì trình duyệt chặn nên chỉ vẽ được bản SVG bằng Claude.

## Xuất video luôn có lời đọc

Khi bấm **Xuất video**, nếu cảnh nào chưa có giọng thật, app tự làm trước khi xuất (tùy chọn "Lời đọc trong video" trong Cài đặt xuất):
1. Dùng nhà cung cấp giọng bạn đang chọn ở tab Giọng đọc.
2. Bản ứng dụng: nếu lỗi thì lần lượt thử Microsoft Edge, giọng hệ điều hành, Google Dịch.
3. Bản trong trình duyệt: thu lại giọng hệ thống qua chia sẻ tab hoặc màn hình kèm âm thanh.
Nếu vẫn thiếu, app hỏi bạn có muốn xuất không có lời đọc ở các cảnh đó hay không. Nút "Giọng thật: n/m" cạnh thời gian cho biết có bao nhiêu cảnh đã có giọng thật.

## Giọng đọc miễn phí, không cần khóa AI trả phí (chỉ có trong bản ứng dụng)

Trong tab **Giọng đọc**, mục "Nhà cung cấp" có sẵn các kênh miễn phí. Bấm "Tạo giọng cho tất cả cảnh" là xong, giọng được lưu thành file thật và vào video khi xuất:

- **Microsoft Edge (giọng Neural):** giọng Việt HoaiMy, NamMinh và nhiều giọng Anh. Chất lượng cao nhất trong các kênh miễn phí. Đây là dịch vụ đọc to của Edge, Microsoft không công bố chính thức nên có thể ngừng hoặc đổi cách xác thực bất cứ lúc nào, và chỉ nên dùng cá nhân. Nếu dùng cho kênh kiếm tiền hoặc thương mại, hãy dùng gói miễn phí chính thức của Microsoft Azure Speech.
- **Giọng của hệ điều hành:** Windows (Microsoft An tiếng Việt, David, Zira...), macOS (Linh...), Linux (cần cài espeak-ng). Chạy ngoại tuyến. Phần Microsoft An trên Windows (OneCore) chưa được thử trên máy Windows thật, nếu lỗi hãy chọn giọng Windows khác trong danh sách.
- **Google Dịch đọc** và **StreamElements (giọng Anh):** không cần khóa, nhưng không chính thức và có giới hạn tần suất.

Muốn dùng bản chạy trong trình duyệt: vào mục "Giọng của máy (miễn phí)" ở tab Giọng đọc, chọn giọng Edge hoặc Windows, bấm "Ghi giọng này cho tất cả cảnh" rồi chia sẻ tab hoặc màn hình kèm âm thanh. App đọc và thu lại từng cảnh theo thời gian thật.

## Lưu ý

- Ứng dụng chưa được ký số nên Windows (SmartScreen) hoặc macOS (Gatekeeper) có thể cảnh báo lần đầu.
  Windows: chọn "Thông tin thêm" rồi "Vẫn chạy". macOS: bấm chuột phải vào ứng dụng, chọn "Mở".
- Bản ứng dụng không có "Claude có sẵn" (chỉ có trong claude.ai). Hãy nhập khóa API ở mục **Kết nối AI**
  (Gemini, OpenAI, Anthropic, OpenRouter...) để dùng AI dựng cảnh, tạo bối cảnh, ảnh và giọng đọc.
  Khóa chỉ lưu trên máy của bạn.
- Dự án, âm thanh và cài đặt lưu trong thư mục dữ liệu của ứng dụng. Nhớ bấm **Tải JSON** để sao lưu dự án.
- Muốn cập nhật tính năng: thay file `app/index.html` bằng bản mới rồi dựng lại.
- Để bảo mật, `main.js` tắt `webSecurity` (để gọi API không vướng CORS). Ứng dụng chỉ nạp file cục bộ và mở mọi liên kết ngoài bằng trình duyệt mặc định. Đừng sửa để nạp trang web khác.
- Xuất video nhanh cần bộ mã hóa của Electron. Bản Electron chính thức có H.264. Trên Windows và macOS, tiếng AAC thường dùng được, nên MP4 chuẩn xuất ra nhanh hơn WebM.
