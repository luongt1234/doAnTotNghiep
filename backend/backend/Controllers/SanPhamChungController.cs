using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations; // Cần thiết cho ValidationException

[Route("api/sanphamchung")]
[ApiController]
public class SanPhamChungController : ControllerBase
{
    private readonly IMediator _mediator;

    public SanPhamChungController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // GET: api/sanphamchung
    [HttpGet("")]
    public async Task<IActionResult> GetAll([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
    {
        try
        {
            var result = await _mediator.Send(new GetAllSanPhamChungQuery());
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.");
        }
    }

    // GET: api/sanphamchung/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        try
        {
            var result = await _mediator.Send(new GetSanPhamChungByIdQuery { Id = id });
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

    // POST: api/sanphamchung
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrUpdateSanPhamChungDto dto)
    {
        try
        {
            // Map DTO sang Command
            var command = new CreateSanPhamChungCommand
            {
                ten_san_pham = dto.ten_san_pham,
                loai = dto.loai,
                mo_ta = dto.mo_ta,
                don_vi_id = dto.don_vi_id
            };
            var newId = await _mediator.Send(command);
            return CreatedAtAction(nameof(GetById), new { id = newId }, null);
        }
        catch (ValidationException ex) // Bắt lỗi validation nếu bạn triển khai trong handler
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            // _logger.LogError(ex, "Lỗi khi tạo sản phẩm chung mới.");
            return StatusCode(500, "Đã xảy ra lỗi khi tạo sản phẩm.");
        }
    }

    // PUT: api/sanphamchung/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreateOrUpdateSanPhamChungDto dto)
    {
        try
        {
            var command = new UpdateSanPhamChungCommand
            {
                id = id,
                ten_san_pham = dto.ten_san_pham,
                loai = dto.loai,
                mo_ta = dto.mo_ta,
                don_vi_id = dto.don_vi_id
            };
            await _mediator.Send(command);
            return NoContent(); // Thành công
        }
        catch (KeyNotFoundException ex) // Ném lỗi này từ handler nếu không tìm thấy
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            // _logger.LogError(ex, "Lỗi khi cập nhật sản phẩm chung ID: {id}", id);
            return StatusCode(500, "Đã xảy ra lỗi khi cập nhật sản phẩm.");
        }
    }

    // DELETE: api/sanphamchung/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        try
        {
            await _mediator.Send(new DeleteSanPhamChungCommand { Id = id });
            return NoContent(); // Thành công
        }
        catch (KeyNotFoundException ex) // Ném lỗi này từ handler nếu không tìm thấy
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex) // Bắt lỗi nghiệp vụ (sản phẩm đang được sử dụng)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            // _logger.LogError(ex, "Lỗi khi xóa sản phẩm chung ID: {id}", id);
            return StatusCode(500, "Đã xảy ra lỗi khi xóa sản phẩm.");
        }
    }

    [HttpGet("{ma}")]
    public async Task<IActionResult> GetByMa([FromRoute] string ma)
    {
        try
        {
            var result = await _mediator.Send(new GetSanPhamChungByLoaiQuery { ma = ma });
            if (result == null)
            {
                return NotFound($"Không tìm thấy sản phẩm chung với ID: {ma}");
            }
            return Ok(result);
        }
        catch (Exception ex)
        {
            // _logger.LogError(ex, "Lỗi xảy ra khi tìm sản phẩm chung với ID: {id}", id);
            return StatusCode(500, "Đã xảy ra lỗi hệ thống.");
        }
    }
}