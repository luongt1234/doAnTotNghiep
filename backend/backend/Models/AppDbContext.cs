using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace DoAnTotNghiep.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<NguoiDung> NguoiDungs { get; set; }
        public DbSet<SanPhamChung> SanPhamChungs { get; set; }
        public DbSet<SanPhamDang> SanPhamDangs { get; set; }
        public DbSet<DonHang> DonHangs { get; set; }
        public DbSet<ChiTietDonHang> ChiTietDonHangs { get; set; }
        public DbSet<ThanhToan> ThanhToans { get; set; }
        public DbSet<HoaDonDienTu> HoaDonDienTus { get; set; }
        public DbSet<DanhGia> DanhGias { get; set; }
        public DbSet<TinNhan> TinNhans { get; set; }
        public DbSet<LichSuGiaoDich> LichSuGiaoDichs { get; set; }
        public DbSet<DanhMuc> danhMucs { get; set; }
        public DbSet<NhatKySanPham> NhatKySanPhams { get; set; }
        public DbSet<ViGiaoDich> ViGiaoDich { get; set; }
        public DbSet<YeuCauDangKy> YeuCauDangKys { get; set; }
        public DbSet<HopDongBaoTieu> HopDongBaoTieus { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<SanPhamDang>(entity =>
            {
                entity.Property(p => p.chat_luong_id)
                      .HasColumnType("char(36)")
                      .UseCollation("utf8mb4_unicode_ci");

                entity.Property(x => x.tinh_trang)
                      .HasConversion<string>();
            });

            modelBuilder.Entity<SanPhamChung>(entity =>
            {
                entity.Property(p => p.loai_id)
                      .HasColumnType("char(36)")
                      .UseCollation("utf8mb4_unicode_ci");

                entity.Property(p => p.don_vi_id)
                      .HasColumnType("char(36)")
                      .UseCollation("utf8mb4_unicode_ci");
            });

            modelBuilder.Entity<SanPhamDang>()
                .Property(x => x.tinh_trang)
                .HasConversion<string>();
            modelBuilder.Entity<DonHang>()
                .Property(x => x.trang_thai)
                .HasConversion<string>();
            modelBuilder.Entity<ThanhToan>()
                .Property(x => x.phuong_thuc)
                .HasConversion<string>();
            modelBuilder.Entity<ThanhToan>()
                .Property(x => x.trang_thai)
                .HasConversion<string>();
            modelBuilder.Entity<TinNhan>()
                .Property(x => x.trang_thai)
                .HasConversion<string>();
            modelBuilder.Entity<ViGiaoDich>()
                .Property(x => x.trang_thai)
                .HasConversion<string>();

            modelBuilder.Entity<NguoiDung>().HasKey(n => n.Id);
            modelBuilder.Entity<SanPhamChung>().HasKey(s => s.Id);
            modelBuilder.Entity<SanPhamDang>().HasKey(s => s.id);
            modelBuilder.Entity<DonHang>().HasKey(d => d.Id);
            modelBuilder.Entity<ChiTietDonHang>().HasKey(c => c.Id);
            modelBuilder.Entity<ThanhToan>().HasKey(t => t.Id);
            modelBuilder.Entity<HoaDonDienTu>().HasKey(h => h.Id);
            modelBuilder.Entity<DanhGia>().HasKey(d => d.Id);
            modelBuilder.Entity<TinNhan>().HasKey(t => t.Id);
            modelBuilder.Entity<LichSuGiaoDich>().HasKey(l => l.Id);
            modelBuilder.Entity<DanhMuc>().HasKey(d => d.Id);
            modelBuilder.Entity<NhatKySanPham>().HasKey(nk => nk.id);
            modelBuilder.Entity<ViGiaoDich>().HasKey(vgd => vgd.id);

            modelBuilder.Entity<SanPhamDang>()
                .HasOne(s => s.san_pham_chung)
                .WithMany(spc => spc.SanPhamDangs)
                .HasForeignKey(s => s.Spc_id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<SanPhamDang>()
                .HasOne(s => s.NguoiDung)
                .WithMany(n => n.SanPhamDangs)
                .HasForeignKey(s => s.User_Id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<DonHang>()
                .HasOne(d => d.nguoi_mua)
                .WithMany(n => n.DonHangMua)
                .HasForeignKey(d => d.nguoi_mua_id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<DonHang>()
                .HasOne(d => d.nguoi_ban)
                .WithMany(n => n.DonHangBan)
                .HasForeignKey(d => d.nguoi_ban_id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<NguoiDung>()
                .HasOne(n => n.VaiTro)
                .WithMany(d => d.NguoiDungs)
                .HasForeignKey(n => n.vai_tro_id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ChiTietDonHang>()
                .HasOne(c => c.DonHang)
                .WithMany(d => d.ChiTietDonHangs)
                .HasForeignKey(c => c.don_hang_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ChiTietDonHang>()
                .HasOne(c => c.SanPhamDang)
                .WithMany(s => s.ChiTietDonHangs)
                .HasForeignKey(c => c.spd_id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<DonHang>()
                .HasMany(d => d.ThanhToans)
                .WithOne(t => t.DonHang)
                .HasForeignKey(t => t.don_hang_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<DonHang>()
                .HasMany(d => d.HoaDonDienTus)
                .WithOne(h => h.DonHang)
                .HasForeignKey(h => h.don_hang_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<DonHang>()
                .HasMany(d => d.DanhGias)
                .WithOne(dg => dg.DonHang)
                .HasForeignKey(dg => dg.don_hang_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<DanhGia>()
                .HasOne(d => d.NguoiDanhGia)
                .WithMany(n => n.DanhGias)
                .HasForeignKey(d => d.nguoi_danh_gia_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<DanhGia>()
                .HasOne(d => d.NguoiBiDanhGia)
                .WithMany(n => n.DanhGiaNhan)
                .HasForeignKey(d => d.nguoi_bi_danh_gia_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TinNhan>()
                .HasOne(t => t.NguoiGui)
                .WithMany(n => n.TinNhanGui)
                .HasForeignKey(t => t.nguoi_gui_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TinNhan>()
                .HasOne(t => t.NguoiNhan)
                .WithMany(n => n.TinNhanNhan)
                .HasForeignKey(t => t.nguoi_nhan_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<LichSuGiaoDich>()
                .HasOne(l => l.DonHang)
                .WithMany()
                .HasForeignKey(l => l.don_hang_id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<NhatKySanPham>(entity =>
            {
                entity.Property(e => e.id)
                    .HasColumnType("char(36)")
                    .UseCollation("utf8mb4_unicode_ci");
                entity.Property(e => e.san_pham_id)
                    .HasColumnType("char(36)")
                    .UseCollation("utf8mb4_unicode_ci");
                entity.Property(e => e.nguoi_thuc_hien_id)
                    .HasColumnType("char(36)")
                    .UseCollation("utf8mb4_unicode_ci");

                entity.HasOne(nk => nk.SanPhamDang)
                    .WithMany()
                    .HasForeignKey(nk => nk.san_pham_id)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(nk => nk.NguoiDung)
                    .WithMany()
                    .HasForeignKey(nk => nk.nguoi_thuc_hien_id)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(nk => nk.san_pham_id);
                entity.HasIndex(nk => nk.nguoi_thuc_hien_id);
            });
            modelBuilder.Entity<ViGiaoDich>(entity =>
            {
                entity.HasOne(d => d.nguoi_dung)
                      .WithMany(p => p.LichSuVi)
                      .HasForeignKey(d => d.user_id)
                      .OnDelete(DeleteBehavior.Cascade);
            });
            modelBuilder.Entity<YeuCauDangKy>(entity =>
            {
                entity.Property(e => e.id)
                      .HasColumnType("char(36)")
                      .UseCollation("utf8mb4_unicode_ci");
                // Các trường khác EF tự map tốt rồi
            });
            modelBuilder.Entity<DonHang>(entity =>
            {
                entity.Property(d => d.is_dat_hang)
                      .HasColumnName("is_dat_hang")
                      .HasColumnType("TINYINT(1)")
                      .IsRequired();
            });

            // --- Config cho HopDongBaoTieu ---
            modelBuilder.Entity<HopDongBaoTieu>(entity =>
            {
                entity.Property(e => e.id)
                      .HasColumnType("char(36)")
                      .UseCollation("utf8mb4_unicode_ci");

                // Map quan hệ
                entity.HasOne(hd => hd.NongDan)
                      .WithMany() // Nếu NguoiDung không cần list HopDong thì để trống
                      .HasForeignKey(hd => hd.nong_dan_id)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(hd => hd.DoanhNghiep)
                      .WithMany()
                      .HasForeignKey(hd => hd.doanh_nghiep_id)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(hd => hd.SanPham)
                      .WithMany()
                      .HasForeignKey(hd => hd.spd_id)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<NguoiDung>()
                .HasIndex(n => n.Username)
                .IsUnique();
            modelBuilder.Entity<NguoiDung>()
                .HasIndex(n => n.Email)
                .IsUnique();
            modelBuilder.Entity<DonHang>()
                .HasIndex(d => d.nguoi_ban_id);
            modelBuilder.Entity<DonHang>()
                .HasIndex(d => d.nguoi_mua_id);
            modelBuilder.Entity<ThanhToan>()
                .HasIndex(t => t.don_hang_id);
            modelBuilder.Entity<DanhGia>()
                .HasIndex(d => d.don_hang_id);
            modelBuilder.Entity<DanhGia>()
                .HasIndex(d => d.nguoi_danh_gia_id);
            modelBuilder.Entity<DanhGia>()
                .HasIndex(d => d.nguoi_bi_danh_gia_id);
            modelBuilder.Entity<ChiTietDonHang>()
                .HasIndex(c => c.spd_id);
            modelBuilder.Entity<LichSuGiaoDich>()
                .HasIndex(l => l.thanh_toan_id);
            modelBuilder.Entity<LichSuGiaoDich>()
                .HasIndex(l => l.thuc_hien_boi);
        }
    }
}