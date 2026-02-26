using backend.Queries.DanhMucQuery;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class danhMucController : ControllerBase
    {
        private readonly IMediator _mediator;
        public danhMucController(IMediator mediator)
        {
            _mediator = mediator;
        }
        [HttpGet("")]
        public async Task<ActionResult> GetAll([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                var request = new GetAllDanhMucQuery
                {
                    PageNumber = pageNumber,
                    PageSize = pageSize
                };
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request. " + ex.Message);
            }
        }
        [HttpGet("{loai}")]
        public async Task<ActionResult> GetByLoai([FromRoute] string loai, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                var request = new GetListDanhMucByLoai
                {
                    PageNumber = pageNumber,
                    PageSize = pageSize,
                    Loai = loai
                };
                var result = await _mediator.Send(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while processing your request. " + ex.Message);
            }
        }
    }
}
