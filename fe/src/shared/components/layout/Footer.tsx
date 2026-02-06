export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/5 bg-[#080808] py-20">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-16 px-4 md:grid-cols-4 md:px-12">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <span className="material-symbols-outlined fill-1 text-sm text-white">
                play_circle
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tighter text-white">STREAMFLOW</h2>
          </div>
          <p className="text-sm leading-relaxed text-gray-500">
            Trang xem phim online chất lượng cao, cập nhật phim mới nhanh nhất với các thể loại phim
            bộ, phim lẻ hấp dẫn, hoàn toàn miễn phí. Trải nghiệm cinematic đỉnh cao.
          </p>
        </div>

        <div>
          <h3 className="mb-8 text-xs font-black uppercase tracking-[0.2em] text-white">
            Danh mục
          </h3>
          <ul className="flex flex-col gap-4 text-sm font-bold text-gray-500">
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Phim bộ mới nhất
              </button>
            </li>
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Phim lẻ cập nhật
              </button>
            </li>
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Phim chiếu rạp
              </button>
            </li>
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Phim thuyết minh
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-8 text-xs font-black uppercase tracking-[0.2em] text-white">Hỗ trợ</h3>
          <ul className="flex flex-col gap-4 text-sm font-bold text-gray-500">
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Trung tâm trợ giúp
              </button>
            </li>
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Điều khoản sử dụng
              </button>
            </li>
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Chính sách bảo mật
              </button>
            </li>
            <li>
              <button type="button" className="transition-colors hover:text-primary">
                Liên hệ quảng cáo
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-8 text-xs font-black uppercase tracking-[0.2em] text-white">Kết nối</h3>
          <div className="flex gap-4">
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full border border-white/5 bg-white/5 transition-all duration-300 hover:bg-primary"
            >
              <span className="material-symbols-outlined text-lg text-white">public</span>
            </button>
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full border border-white/5 bg-white/5 transition-all duration-300 hover:bg-primary"
            >
              <span className="material-symbols-outlined text-lg text-white">share</span>
            </button>
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full border border-white/5 bg-white/5 transition-all duration-300 hover:bg-primary"
            >
              <span className="material-symbols-outlined text-lg text-white">mail</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-20 flex w-full max-w-7xl flex-col items-center justify-between gap-8 border-t border-white/5 px-4 pt-10 text-[10px] font-black uppercase tracking-[0.25em] text-gray-600 md:flex-row md:px-12">
        <p>© 2024 STREAMFLOW. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-10">
          <span>DESIGNED BY EXPERT</span>
          <span>HD MOVIE STREAMING</span>
        </div>
      </div>
    </footer>
  );
}
