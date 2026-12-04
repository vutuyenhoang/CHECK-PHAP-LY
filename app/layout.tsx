import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "CHECK PHÁP LÝ: tra cứu văn bản pháp luật còn hiệu lực",
  description: "Tra cứu văn bản pháp luật thuế, hải quan, sở hữu trí tuệ đang áp dụng và hỏi đáp có trích dẫn.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap&subset=vietnamese"
        />
      </head>
      <body>
        <header className="topbar">
          <div className="wrap">
            <Link href="/" className="logo">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6zM8 21h8" />
              </svg>
              CHECK PHÁP LÝ
            </Link>
            <nav className="nav" aria-label="Điều hướng chính">
              <Link href="/tra-cuu">Tra cứu văn bản</Link>
              <Link href="/hoi-dap">Hỏi đáp pháp luật</Link>
              <Link href="/tra-cuu?loai=C%C3%B4ng%20v%C4%83n">Công văn</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="footer">
          <div className="wrap">
            Kết quả tra cứu và hỏi đáp chỉ để tham khảo, không thay thế ý kiến của luật sư hoặc cơ quan có thẩm quyền. Dữ liệu
            lấy từ nguồn chính thống của Nhà nước; mỗi văn bản ghi rõ nguồn và ngày cập nhật.
          </div>
        </footer>
      </body>
    </html>
  );
}
