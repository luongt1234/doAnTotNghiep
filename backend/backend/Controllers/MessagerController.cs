using backend.Commands.MessageCommand;
using backend.Queries.MessageQuery;
using backend.Utils;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MessageController : ControllerBase
    {
        private readonly IMediator _mediator;

        public MessageController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("")]
        public async Task<IActionResult> GetMessageByUser([FromQuery] GetMessageByUserQuery request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    return BadRequest("UserId không hợp lệ");
                }
                request.user_id = user_id.Value;
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Lỗi khi lấy danh sách tin nhắn" + ex.Message);
            }
        }

        [HttpPost("")]
        public async Task<IActionResult> CreateMessage(CreateMessageCommand request)
        {
            try
            {
                var user_id = User.GetUserId();

                if (!user_id.HasValue)
                {
                    return BadRequest("UserId không hợp lệ");
                }
                request.user_id = user_id.Value;
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Lỗi khi gửi tin nhắn" + ex.Message);
            }
        }

        [HttpGet("conversations")]
        public async Task<IActionResult> GetConversations()
        {
            try
            {
                var userId = User.GetUserId();

                if (!userId.HasValue)
                {
                    return Unauthorized("Không tìm thấy User ID từ token.");
                }

                // Khởi tạo Query mới và truyền UserId hiện tại vào
                var request = new GetConversationsQuery
                {
                    UserId = userId.Value
                };

                var result = await _mediator.Send(request);

                // Trả về list ConversationDto (chứa Partner Name, Last Message, Unread Count)
                return Ok(result);
            }
            catch (Exception ex)
            {
                // Thêm log chi tiết nếu cần thiết
                return StatusCode(500, $"Lỗi khi lấy danh sách hội thoại: {ex.Message}");
            }
        }
    }
}
