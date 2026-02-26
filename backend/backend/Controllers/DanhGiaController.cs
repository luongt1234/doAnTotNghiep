using backend.Commands.DanhGiaCommand;
using backend.Queries.DanhGiaQuery;
using backend.Utils;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DanhGiaController : ControllerBase
    {
        private readonly IMediator _mediator;
        public DanhGiaController(IMediator mediator)
        {
            _mediator = mediator;
        }
        [HttpPost("")]
        public async Task<IActionResult> CreateEvaluate([FromBody] CreateEvaluateCommmand request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    return BadRequest("UserId không hợp lệ");
                }

                request.nguoiDanhGiaID = user_id.Value;
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi đánh giá {ex.Message}");
            }
        }
        [HttpGet("")]
        public async Task<IActionResult> GetReviewsByUser([FromRoute] GetEvaluateByUserQuery request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    return BadRequest("UserId không hợp lệ");
                }

                request.UserId = user_id.Value;
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi lấy đánh giá {ex.Message}");
            }
        }
        [HttpGet("{productId}")]
        public async Task<IActionResult> GetReviewsByProduct([FromRoute] GetEvaluateByProductQuery request)
        {
            try
            {
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi lấy đánh giá {ex.Message}");
            }
        }
    }
}