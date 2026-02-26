using backend.Commands.DonHangCommand;
using backend.Queries.DonHang;
using backend.Utils;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DonHangController : ControllerBase
    {
        private readonly IMediator _mediator;
        public DonHangController(IMediator mediator)
        {
            _mediator = mediator;
        }
        [HttpGet("")]
        public async Task<IActionResult> GetProductByUser([FromQuery] GetProductByUserQuery request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (user_id.HasValue)
                {
                    request.Id = user_id.Value;
                }
                else
                {
                    return BadRequest("UserId không hợp lệ");
                }

                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi khi lấy danh sách đơn hàng");
            }
        }
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateDonHangStatus(Guid id, [FromBody] UpdateDonHangStatusCommand request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    return BadRequest("UserId không hợp lệ");
                }

                if (request.NewTrangThai != "xac_nhan" && request.NewTrangThai != "huy" && request.NewTrangThai != "dang_giao" && request.NewTrangThai != "hoan_tat")
                {
                    return BadRequest(new { message = "Trạng thái không hợp lệ." });
                }

                var command = new UpdateDonHangStatusCommand
                {
                    DonHangId = id,
                    NewTrangThai = request.NewTrangThai,
                    user_id = user_id.Value
                };

                var result = await _mediator.Send(command);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi khi lấy danh sách đơn hàng");
            }
        }
        [HttpGet("thongke")]
        public async Task<IActionResult> getStatisticalByUser([FromQuery] GetStatisticalByUserQuery request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (user_id.HasValue)
                {
                    request.user_id = user_id.Value;
                }
                else
                {
                    return BadRequest("UserId không hợp lệ");
                }

                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi khi lấy danh sách đơn hàng");
            }
        }
        [HttpGet("top-products")]
        public async Task<IActionResult> GetTopSellingProducts()
        {
            try
            {
                var userId = User.GetUserId();

                if (!userId.HasValue)
                {
                    return BadRequest("UserId không hợp lệ");
                }

                var query = new GetTopSellingProductsQuery
                {
                    UserId = userId.Value,
                    TopN = 5 // Lấy top 5
                };

                var result = await _mediator.Send(query);
                return Ok(result);
            }
            catch (Exception ex)
            {
                // Log error here
                return StatusCode(500, "Đã xảy ra lỗi khi lấy danh sách sản phẩm bán chạy: " + ex.Message);
            }
        }
        [HttpPost("tao-moi")]
        public async Task<IActionResult> CreateDonHang([FromBody] CreateDonHangCommand request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    // Đảm bảo ID người mua trong payload khớp với ID trong token
                    return Forbid("Bạn không có quyền thực hiện giao dịch này.");
                }
                request.nguoi_mua_id = user_id.Value;
                // Command sẽ xử lý logic tạo đơn hàng và chi tiết đơn hàng
                var result = await _mediator.Send(request);
                return Ok(new { DonHangId = result, message = "Đã tạo đơn hàng thành công" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
        [HttpPost("create-from-order")]
        public async Task<IActionResult> CreateOrderFromContract([FromBody] CreateOrderFromContractCommand request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    // Đảm bảo chỉ có Nông dân (người bán trong HĐ) mới được tạo đơn hàng
                    return Forbid("Bạn không có quyền tạo đơn hàng từ hợp đồng này.");
                }
                request.nong_dan_id = user_id.Value;
                var result = await _mediator.Send(request);
                return Ok(new { DonHangId = result, message = "Đã chuyển hợp đồng thành đơn hàng giao dịch." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}