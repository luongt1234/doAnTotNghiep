using backend.Commands.ThanhToanCommand;
using backend.DTOs;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ThanhToanController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ThanhToanController(IMediator mediator)
        {
            _mediator = mediator;
        }

        /// <summary>
        /// Tạo một yêu cầu thanh toán mới (thường cho COD hoặc Chuyển khoản)
        /// Endpoint này tương ứng với axiosInstance.post('/api/thanh-toan/tao-moi', paymentData);
        /// </summary>
        [HttpPost("tao-moi")]
        public async Task<IActionResult> TaoMoiThanhToan([FromBody] CreateNewPaymentCommand request)
        {
            try
            {
                var result = await _mediator.Send(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        [HttpPost("create-url")]
        public async Task<IActionResult> CreateUrl([FromBody] CreateMomoLinkCommand command)
        {
            try
            {
                var result = await _mediator.Send(command);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi tạo liên kết thanh toán {ex}");
            }
        }

        // API 2: IPN (Webhook) - MoMo gọi vào đây
        [HttpPost("momo-ipn")]
        [AllowAnonymous]
        public async Task<IActionResult> MomoIpn([FromBody] MomoIpnRequest request)
        {
            // Gói data vào Command để xử lý
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values.SelectMany(v => v.Errors)
                                                  .Select(e => e.ErrorMessage)
                                                  .ToList();
                    foreach (var err in errors)
                        Console.WriteLine("Lỗi Model: " + err);

                    return BadRequest(new { message = "Dữ liệu không hợp lệ", errors });
                }
                var command = new ProcessMomoIpnCommand { Data = request };
                var result = await _mediator.Send(command);

                if (result)
                {
                    return NoContent(); // 204 OK
                }
                return BadRequest();
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"lỗi khi giao  dịch");
            }
        }
        [HttpPost("complete-order")]
        public async Task<IActionResult> CompleteOrder([FromBody] CompleteOrderCommand command)
        {
            if (command == null || command.DonHangId == null || command.DonHangId == Guid.Empty)
            {
                return BadRequest(new { message = "Mã đơn hàng không hợp lệ." });
            }

            try
            {
                var result = await _mediator.Send(command);

                if (result)
                {
                    return Ok(new { message = "Xác nhận thành công! Tiền đã được chuyển vào ví khả dụng của người bán." });
                }
                else
                {
                    return BadRequest(new { message = "Không thể hoàn tất đơn hàng. Có thể đơn hàng không tồn tại, đã hoàn tất trước đó, hoặc chưa có tiền tạm giữ." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Lỗi hệ thống: " + ex.Message });
            }
        }

    }
}
