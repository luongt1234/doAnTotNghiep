using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class FixCollationUnicodeFinal : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            //migrationBuilder.DropForeignKey(
            //    name: "FK_danh_muc_danh_muc_ChatLuongId",
            //    table: "danh_muc");

            //migrationBuilder.DropForeignKey(
            //    name: "FK_san_pham_chung_danh_muc_loai_id",
            //    table: "san_pham_chung");

            //migrationBuilder.DropUniqueConstraint(
            //    name: "AK_danh_muc_TempId",
            //    table: "danh_muc");

            //migrationBuilder.DropIndex(
            //    name: "IX_danh_muc_ChatLuongId",
            //    table: "danh_muc");

            //migrationBuilder.DropColumn(
            //    name: "ChatLuongId",
            //    table: "danh_muc");

            //migrationBuilder.DropColumn(
            //    name: "TempId",
            //    table: "danh_muc");

            migrationBuilder.AlterColumn<Guid>(
                name: "loai_id",
                table: "san_pham_chung",
                type: "char(36)",
                nullable: true,
                collation: "utf8mb4_unicode_ci",
                oldClrType: typeof(string),
                oldType: "char(100)",
                oldMaxLength: 100,
                oldNullable: true)
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<Guid>(
                name: "don_vi_id",
                table: "san_pham_chung",
                type: "char(36)",
                nullable: false,
                collation: "utf8mb4_unicode_ci",
                oldClrType: typeof(string),
                oldType: "char(20)",
                oldMaxLength: 20)
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddForeignKey(
                name: "FK_san_pham_chung_danh_muc_loai_id",
                table: "san_pham_chung",
                column: "loai_id",
                principalTable: "danh_muc",
                principalColumn: "id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_san_pham_chung_danh_muc_loai_id",
                table: "san_pham_chung");

            migrationBuilder.AlterColumn<string>(
                name: "loai_id",
                table: "san_pham_chung",
                type: "char(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "char(36)",
                oldNullable: true,
                oldCollation: "utf8mb4_unicode_ci")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "don_vi_id",
                table: "san_pham_chung",
                type: "char(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "char(36)",
                oldCollation: "utf8mb4_unicode_ci")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<Guid>(
                name: "ChatLuongId",
                table: "danh_muc",
                type: "char(36)",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                collation: "ascii_general_ci");

            migrationBuilder.AddColumn<string>(
                name: "TempId",
                table: "danh_muc",
                type: "varchar(255)",
                nullable: false,
                defaultValue: "")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddUniqueConstraint(
                name: "AK_danh_muc_TempId",
                table: "danh_muc",
                column: "TempId");

            migrationBuilder.CreateIndex(
                name: "IX_danh_muc_ChatLuongId",
                table: "danh_muc",
                column: "ChatLuongId");

            migrationBuilder.AddForeignKey(
                name: "FK_danh_muc_danh_muc_ChatLuongId",
                table: "danh_muc",
                column: "ChatLuongId",
                principalTable: "danh_muc",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_san_pham_chung_danh_muc_loai_id",
                table: "san_pham_chung",
                column: "loai_id",
                principalTable: "danh_muc",
                principalColumn: "TempId");
        }
    }
}
