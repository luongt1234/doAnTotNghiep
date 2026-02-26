using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class InitialDatabase : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "danh_muc",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    loai = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ma_gia_tri = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ten_hien_thi = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    thu_tu = table.Column<int>(type: "int", nullable: false),
                    ChatLuongId = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_danh_muc", x => x.id);
                    table.ForeignKey(
                        name: "FK_danh_muc_danh_muc_ChatLuongId",
                        column: x => x.ChatLuongId,
                        principalTable: "danh_muc",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "nguoi_dung",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    Username = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    password_hash = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ho_ten = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Email = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    so_dien_thoai = table.Column<string>(type: "varchar(15)", maxLength: 15, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    vai_tro_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    diem_uy_tin = table.Column<int>(type: "int", nullable: false),
                    ngay_tao = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    dia_chi = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    trang_thai = table.Column<bool>(type: "tinyint(1)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_nguoi_dung", x => x.Id);
                    table.ForeignKey(
                        name: "FK_nguoi_dung_danh_muc_vai_tro_id",
                        column: x => x.vai_tro_id,
                        principalTable: "danh_muc",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "san_pham_chung",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    ten_san_pham = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    loai_id = table.Column<Guid>(type: "char(100)", maxLength: 100, nullable: true, collation: "ascii_general_ci"),
                    mo_ta = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    don_vi_id = table.Column<Guid>(type: "char(20)", maxLength: 20, nullable: false, collation: "ascii_general_ci"),
                    ngay_tao = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    parent_id = table.Column<Guid>(type: "char(36)", nullable: true, collation: "ascii_general_ci")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_san_pham_chung", x => x.Id);
                    table.ForeignKey(
                        name: "FK_san_pham_chung_danh_muc_loai_id",
                        column: x => x.loai_id,
                        principalTable: "danh_muc",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_san_pham_chung_san_pham_chung_parent_id",
                        column: x => x.parent_id,
                        principalTable: "san_pham_chung",
                        principalColumn: "Id");
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "don_hang",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    nguoi_mua_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    nguoi_ban_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    ngay_tao = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    tong_tien = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    trang_thai = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_don_hang", x => x.Id);
                    table.ForeignKey(
                        name: "FK_don_hang_nguoi_dung_nguoi_ban_id",
                        column: x => x.nguoi_ban_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_don_hang_nguoi_dung_nguoi_mua_id",
                        column: x => x.nguoi_mua_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "tin_nhan",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    nguoi_gui_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    nguoi_nhan_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    noi_dung = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    thoi_gian = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    trang_thai = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tin_nhan", x => x.Id);
                    table.ForeignKey(
                        name: "FK_tin_nhan_nguoi_dung_nguoi_gui_id",
                        column: x => x.nguoi_gui_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_tin_nhan_nguoi_dung_nguoi_nhan_id",
                        column: x => x.nguoi_nhan_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "san_pham_dang",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    Spc_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    User_Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    gia = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    so_luong = table.Column<int>(type: "int", nullable: false),
                    tinh_trang = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    hinh_anh = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ngay_dang = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    ngay_tao = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    mo_ta = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ChatLuongId = table.Column<Guid>(type: "char(36)", nullable: true, collation: "ascii_general_ci")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_san_pham_dang", x => x.id);
                    table.ForeignKey(
                        name: "FK_san_pham_dang_danh_muc_ChatLuongId",
                        column: x => x.ChatLuongId,
                        principalTable: "danh_muc",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_san_pham_dang_nguoi_dung_User_Id",
                        column: x => x.User_Id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_san_pham_dang_san_pham_chung_Spc_id",
                        column: x => x.Spc_id,
                        principalTable: "san_pham_chung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "danh_gia",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    don_hang_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    nguoi_danh_gia_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    nguoi_bi_danh_gia_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    so_sao = table.Column<int>(type: "int", nullable: false),
                    binh_luan = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ngay_danh_gia = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_danh_gia", x => x.Id);
                    table.ForeignKey(
                        name: "FK_danh_gia_don_hang_don_hang_id",
                        column: x => x.don_hang_id,
                        principalTable: "don_hang",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_danh_gia_nguoi_dung_nguoi_bi_danh_gia_id",
                        column: x => x.nguoi_bi_danh_gia_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_danh_gia_nguoi_dung_nguoi_danh_gia_id",
                        column: x => x.nguoi_danh_gia_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "hoa_don_dien_tu",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    don_hang_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    ngay_xuat = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    ma_so_thue = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    duong_dan_pdf = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hoa_don_dien_tu", x => x.Id);
                    table.ForeignKey(
                        name: "FK_hoa_don_dien_tu_don_hang_don_hang_id",
                        column: x => x.don_hang_id,
                        principalTable: "don_hang",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "thanh_toan",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    don_hang_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    phuong_thuc = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ngay_thanh_toan = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    so_tien = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    trang_thai = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_thanh_toan", x => x.Id);
                    table.ForeignKey(
                        name: "FK_thanh_toan_don_hang_don_hang_id",
                        column: x => x.don_hang_id,
                        principalTable: "don_hang",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "chi_tiet_don_hang",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    don_hang_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    spd_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    so_luong = table.Column<int>(type: "int", nullable: false),
                    don_gia = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_chi_tiet_don_hang", x => x.Id);
                    table.ForeignKey(
                        name: "FK_chi_tiet_don_hang_don_hang_don_hang_id",
                        column: x => x.don_hang_id,
                        principalTable: "don_hang",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_chi_tiet_don_hang_san_pham_dang_spd_id",
                        column: x => x.spd_id,
                        principalTable: "san_pham_dang",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "lich_su_giao_dich",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    don_hang_id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    thanh_toan_id = table.Column<Guid>(type: "char(36)", nullable: true, collation: "ascii_general_ci"),
                    hanh_dong = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    mo_ta = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    thoi_gian = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    thuc_hien_boi = table.Column<Guid>(type: "char(36)", nullable: true, collation: "ascii_general_ci")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lich_su_giao_dich", x => x.Id);
                    table.ForeignKey(
                        name: "FK_lich_su_giao_dich_don_hang_don_hang_id",
                        column: x => x.don_hang_id,
                        principalTable: "don_hang",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_lich_su_giao_dich_nguoi_dung_thuc_hien_boi",
                        column: x => x.thuc_hien_boi,
                        principalTable: "nguoi_dung",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_lich_su_giao_dich_thanh_toan_thanh_toan_id",
                        column: x => x.thanh_toan_id,
                        principalTable: "thanh_toan",
                        principalColumn: "Id");
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_chi_tiet_don_hang_don_hang_id",
                table: "chi_tiet_don_hang",
                column: "don_hang_id");

            migrationBuilder.CreateIndex(
                name: "IX_chi_tiet_don_hang_spd_id",
                table: "chi_tiet_don_hang",
                column: "spd_id");

            migrationBuilder.CreateIndex(
                name: "IX_danh_gia_don_hang_id",
                table: "danh_gia",
                column: "don_hang_id");

            migrationBuilder.CreateIndex(
                name: "IX_danh_gia_nguoi_bi_danh_gia_id",
                table: "danh_gia",
                column: "nguoi_bi_danh_gia_id");

            migrationBuilder.CreateIndex(
                name: "IX_danh_gia_nguoi_danh_gia_id",
                table: "danh_gia",
                column: "nguoi_danh_gia_id");

            migrationBuilder.CreateIndex(
                name: "IX_danh_muc_ChatLuongId",
                table: "danh_muc",
                column: "ChatLuongId");

            migrationBuilder.CreateIndex(
                name: "IX_don_hang_nguoi_ban_id",
                table: "don_hang",
                column: "nguoi_ban_id");

            migrationBuilder.CreateIndex(
                name: "IX_don_hang_nguoi_mua_id",
                table: "don_hang",
                column: "nguoi_mua_id");

            migrationBuilder.CreateIndex(
                name: "IX_hoa_don_dien_tu_don_hang_id",
                table: "hoa_don_dien_tu",
                column: "don_hang_id");

            migrationBuilder.CreateIndex(
                name: "IX_lich_su_giao_dich_don_hang_id",
                table: "lich_su_giao_dich",
                column: "don_hang_id");

            migrationBuilder.CreateIndex(
                name: "IX_lich_su_giao_dich_thanh_toan_id",
                table: "lich_su_giao_dich",
                column: "thanh_toan_id");

            migrationBuilder.CreateIndex(
                name: "IX_lich_su_giao_dich_thuc_hien_boi",
                table: "lich_su_giao_dich",
                column: "thuc_hien_boi");

            migrationBuilder.CreateIndex(
                name: "IX_nguoi_dung_Email",
                table: "nguoi_dung",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_nguoi_dung_Username",
                table: "nguoi_dung",
                column: "Username",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_nguoi_dung_vai_tro_id",
                table: "nguoi_dung",
                column: "vai_tro_id");

            migrationBuilder.CreateIndex(
                name: "IX_san_pham_chung_loai_id",
                table: "san_pham_chung",
                column: "loai_id");

            migrationBuilder.CreateIndex(
                name: "IX_san_pham_chung_parent_id",
                table: "san_pham_chung",
                column: "parent_id");

            migrationBuilder.CreateIndex(
                name: "IX_san_pham_dang_ChatLuongId",
                table: "san_pham_dang",
                column: "ChatLuongId");

            migrationBuilder.CreateIndex(
                name: "IX_san_pham_dang_Spc_id",
                table: "san_pham_dang",
                column: "Spc_id");

            migrationBuilder.CreateIndex(
                name: "IX_san_pham_dang_User_Id",
                table: "san_pham_dang",
                column: "User_Id");

            migrationBuilder.CreateIndex(
                name: "IX_thanh_toan_don_hang_id",
                table: "thanh_toan",
                column: "don_hang_id");

            migrationBuilder.CreateIndex(
                name: "IX_tin_nhan_nguoi_gui_id",
                table: "tin_nhan",
                column: "nguoi_gui_id");

            migrationBuilder.CreateIndex(
                name: "IX_tin_nhan_nguoi_nhan_id",
                table: "tin_nhan",
                column: "nguoi_nhan_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "chi_tiet_don_hang");

            migrationBuilder.DropTable(
                name: "danh_gia");

            migrationBuilder.DropTable(
                name: "hoa_don_dien_tu");

            migrationBuilder.DropTable(
                name: "lich_su_giao_dich");

            migrationBuilder.DropTable(
                name: "tin_nhan");

            migrationBuilder.DropTable(
                name: "san_pham_dang");

            migrationBuilder.DropTable(
                name: "thanh_toan");

            migrationBuilder.DropTable(
                name: "san_pham_chung");

            migrationBuilder.DropTable(
                name: "don_hang");

            migrationBuilder.DropTable(
                name: "nguoi_dung");

            migrationBuilder.DropTable(
                name: "danh_muc");
        }
    }
}
