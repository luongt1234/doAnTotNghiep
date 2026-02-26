using backend.Commands.AuthCommand;
using backend.Queries.Auth;
using backend.Queries.NguoiDungQuery;
using backend.Services.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly IMediator _mediator;
        private readonly ILogger<AuthController> _logger;
        private readonly IRoleAuthorizationService _authService;

        public AuthController(IConfiguration config, IMediator mediator, ILogger<AuthController> logger, IRoleAuthorizationService authService)
        {
            _config = config;
            _mediator = mediator;
            _logger = logger;
            _authService = authService;
        }

        [HttpPost("signup")]
        public async Task<IActionResult> Signup([FromBody] CreateUserCommand request)
        {
            try
            {
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request." + ex.Message);
            }
        }
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginCommand request)
        {
            try
            {
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request." + ex);
            }
        }
        [HttpGet("me")]
        public async Task<IActionResult> CheckAuth()
        {
            try
            {
                var request = new CheckAuthQuery();
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request." + ex);
            }
        }
        [HttpPost("register-enterprise-request")]
        public async Task<IActionResult> RegisterEnterprise([FromForm] RegisterEnterpriseRequestCommand command)
        {
            try
            {
                var result = await _mediator.Send(command);
                return Ok(new { message = "Gửi yêu cầu thành công" });

            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request." + ex);
            }
        }

        [HttpPost("approve-enterprise")]
        [Authorize]
        public async Task<IActionResult> Approve([FromBody] ApproveEnterpriseCommand command)
        {
            try
            {
                if (!_authService.IsAdmin())
                {
                    return Forbid("Bạn không có quyền");
                }
                await _mediator.Send(command);
                return Ok(new { message = "Đã xử lý yêu cầu thành công" });

            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request." + ex);
            }
        }
        [HttpGet("enterprise-requests")]
        [Authorize]
        public async Task<IActionResult> GetEnterpriseRequests([FromRoute] GetEnterpriseRequestsQuery request)
        {
            try
            {
                if (!_authService.IsAdmin())
                {
                    return Forbid("Bạn không có quyền");
                }
                var result = await _mediator.Send(request);
                return Ok(result);

            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request." + ex);
            }
        }
    }
}
