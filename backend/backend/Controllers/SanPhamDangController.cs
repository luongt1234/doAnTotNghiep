using backend.Commands.SanPhamDangCommand;
using backend.Queries.SanPhamDangQuery;
using backend.Services.Interfaces;
using backend.Utils;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers
{
    [Route("api/sanphamdang")]
    [ApiController]
    [Authorize]
    public class SanPhamDangController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ISellerAuthService _sellerAuth;
        private readonly IUserService _userService;
        private readonly IRoleAuthorizationService _authService;
        public SanPhamDangController(IMediator mediator, ISellerAuthService sellerAuth, IUserService userService, IRoleAuthorizationService authService)
        {
            _mediator = mediator;
            _sellerAuth = sellerAuth;
            _userService = userService;
            _authService = authService;
        }

        private Guid GetCurrentUserId()
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdString))
            {
                throw new UnauthorizedAccessException("Không thể xác thực người dùng.");
            }
            return Guid.Parse(userIdString);
        }

        [HttpGet("")]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                var query = new GetAllSanPhamDangQuery
                {
                    pageNumber = pageNumber,
                    pageSize = pageSize
                };

                var result = await _mediator.Send(query);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.");
            }
        }
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetById(Guid id)
        {
            try
            {
                var request = new GetSanPhamDangByIdQuery { id = id };
                var result = await _mediator.Send(request);
                if (result == null)
                {
                    return NotFound($"Không tìm thấy sản phẩm chung với ID: {id}");
                }
                return Ok(result);
            }
            catch (Exception ex)
            {
                // _logger.LogError(ex, "Lỗi xảy ra khi tìm sản phẩm chung với ID: {id}", id);
                return StatusCode(500, "Đã xảy ra lỗi hệ thống.");
            }
        }

        [HttpPost("")]
        public async Task<IActionResult> Create([FromForm] CreateSanPhamDangCommand command)
        {
            try
            {
                await _sellerAuth.ValidateCreationPermissionAsync();

                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                command.user_id = Guid.Parse(userIdString);
                var result = await _mediator.Send(command);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Đã xảy ra lỗi khi thêm sản phẩm: {ex.InnerException?.Message}");
            }
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> update(Guid id, [FromBody] UpdateSanPhamDangCommand request)
        {
            try
            {
                await _sellerAuth.ValidateCreationPermissionAsync();
                var command = new UpdateSanPhamDangCommand
                {
                    id = id,
                    gia = request.gia,
                    so_luong = request.so_luong,
                    tinh_trang = request.tinh_trang,
                    hinh_anh = request.hinh_anh,
                    current_user_id = GetCurrentUserId()
                };
                await _mediator.Send(command);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi khi cập nhật sản phẩm.");
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            try
            {
                await _mediator.Send(new DeleteSanPhamDangCommand { id = id });
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                // _logger.LogError(ex, "Lỗi khi xóa sản phẩm chung ID: {id}", id);
                return StatusCode(500, "Đã xảy ra lỗi khi xóa sản phẩm.");
            }
        }

        [HttpGet("user")]
        public async Task<IActionResult> GetListProductByUser([FromQuery] GetListProductByUserQuery request)
        {
            try
            {
                var userId = User.GetUserId();

                if (userId == null)
                    return Unauthorized("Không tìm thấy thông tin người dùng hoặc token không hợp lệ.");

                request.id = userId.Value;

                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi lấy danh sách sản phẩm người dùng: {ex.InnerException?.Message}");
            }
        }

        [HttpPost("sendrequest")]
        public async Task<IActionResult> SendRequest([FromBody] SendRequestCommand request)
        {
            try
            {
                if (!_authService.IsBuyer() && !_authService.IsAdmin())
                {
                    return Forbid();
                }

                Guid buyerId;
                if (!Guid.TryParse(_authService.GetCurrentUserId(), out buyerId))
                {
                    throw new Exception("Guid không hợp lệ");
                }
                request.user_id = buyerId;

                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi khi lấy danh sách sản phẩm người dùng: {ex.InnerException?.Message}");
            }
        }

        [HttpGet("product")]
        [AllowAnonymous]
        public async Task<IActionResult> GetProduct([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                var query = new GetSanPhamDangQuery
                {
                    PageNumber = pageNumber,
                    PageSize = pageSize
                };

                var result = await _mediator.Send(query);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.");
            }
        }

        //[HttpGet("user")]
        //public async Task<IActionResult> GetProductByUser(GetProductByUserQuery request)
        //{
        //    try
        //    {
        //        var userId = User.GetUserId();
        //        if (userId == null)
        //            return Forbid();

        //        request.Id = userId.Value;
        //        var result = await _mediator.Send(request);
        //        return Ok(result);
        //    }
        //    catch (Exception ex)
        //    {
        //        return StatusCode(500, $"Lỗi khi lấy danh sách sản phẩm người dùng: {ex.InnerException?.Message}");
        //    }
        //}
    }
}