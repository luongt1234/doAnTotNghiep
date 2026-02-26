using backend.Commands.NhatKiSanPhamCommand;
using backend.Queries.NhatKiSanPhamQuery;
using backend.Services.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class NhatKiSanPhamController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IRoleAuthorizationService _authService;

        public NhatKiSanPhamController(IMediator mediator, IRoleAuthorizationService authService)
        {
            _mediator = mediator;
            _authService = authService;
        }

        [HttpGet("")]
        public async Task<IActionResult> GetTrackingProducyByUser([FromQuery] GetTrackingProducyByUserQuery request)
        {
            try
            {
                Guid userId;
                if (!Guid.TryParse(_authService.GetCurrentUserId(), out userId))
                {
                    throw new Exception("Guid không hợp lệ");
                }
                request.user_id = userId;

                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã lấy lịch sử ghi");
            }
        }

        [HttpPost("")]
        public async Task<IActionResult> CreateTrackingLog(CreateTrackingLogCommand request)
        {
            try
            {
                Guid userId;
                if (!Guid.TryParse(_authService.GetCurrentUserId(), out userId))
                {
                    throw new Exception("Guid không hợp lệ");
                }
                request.NguoiThucHienId = userId;

                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi khi ghi lịch sử");
            }
        }
    }
}
