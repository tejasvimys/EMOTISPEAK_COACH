using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EmotiSpeakCoach.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddStarsToChildAndSession : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "StarsEarned",
                table: "Sessions",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "TotalStars",
                table: "Children",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddCheckConstraint(
                name: "CK_Session_StarsEarned_NonNegative",
                table: "Sessions",
                sql: "\"StarsEarned\" >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Child_TotalStars_NonNegative",
                table: "Children",
                sql: "\"TotalStars\" >= 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Session_StarsEarned_NonNegative",
                table: "Sessions");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Child_TotalStars_NonNegative",
                table: "Children");

            migrationBuilder.DropColumn(
                name: "StarsEarned",
                table: "Sessions");

            migrationBuilder.DropColumn(
                name: "TotalStars",
                table: "Children");
        }
    }
}
