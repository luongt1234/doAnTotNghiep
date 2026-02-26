using AutoMapper;
using AutoMapper.QueryableExtensions; // Bắt buộc để dùng ProjectTo
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore; // Bắt buộc để dùng ToListAsync, CountAsync, AsNoTracking

namespace backend.Queries.MessageQuery
{
    public record GetMessageByUserQuery : IRequest<PaginatedResult<TinNhanDto>>
    {
        public Guid user_id { get; set; }
        public Guid receiver_id { get; set; }
        public int pageSize { get; set; } = 20;
        public int pageNumber { get; set; } = 1;
    }

    public class GetMessageByUserQueryHandler : IRequestHandler<GetMessageByUserQuery, PaginatedResult<TinNhanDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetMessageByUserQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<TinNhanDto>> Handle(GetMessageByUserQuery request, CancellationToken cancellationToken)
        {
            var query = _context.TinNhans
                .AsNoTracking()
                .Where(x => (x.nguoi_nhan_id == request.user_id && x.nguoi_gui_id == request.receiver_id)
                         || (x.nguoi_gui_id == request.user_id && x.nguoi_nhan_id == request.receiver_id));

            int totalCount = await query.CountAsync(cancellationToken);

            if (totalCount == 0)
            {
                return new PaginatedResult<TinNhanDto>(new List<TinNhanDto>(), 0, request.pageNumber, request.pageSize);
            }

            var items = await query
                .OrderByDescending(x => x.thoi_gian)
                .Skip((request.pageNumber - 1) * request.pageSize)
                .Take(request.pageSize)
                .ProjectTo<TinNhanDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);

            return new PaginatedResult<TinNhanDto>(items, totalCount, request.pageNumber, request.pageSize);
        }
    }
}