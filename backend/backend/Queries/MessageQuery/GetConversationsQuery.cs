using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.MessageQuery
{
    public class ConversationDto
    {
        public Guid PartnerId { get; set; }
        public string PartnerName { get; set; }
        public string LastMessage { get; set; }
        public DateTime LastMessageTime { get; set; }
        public int UnreadCount { get; set; }
    }

    public record GetConversationsQuery : IRequest<PaginatedResult<ConversationDto>>
    {
        public Guid UserId { get; init; }
    }

    public class GetConversationsQueryHandler : IRequestHandler<GetConversationsQuery, PaginatedResult<ConversationDto>>
    {
        private readonly AppDbContext _context;

        public GetConversationsQueryHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PaginatedResult<ConversationDto>> Handle(GetConversationsQuery request, CancellationToken cancellationToken)
        {
            var allMessages = _context.TinNhans
                .AsNoTracking()
                .Where(x => x.nguoi_gui_id == request.UserId || x.nguoi_nhan_id == request.UserId);

            var conversations = await allMessages
                .GroupBy(x => x.nguoi_gui_id == request.UserId ? x.nguoi_nhan_id : x.nguoi_gui_id)
                .Select(g => new
                {
                    PartnerId = g.Key,
                    LastMessageTime = g.Max(m => m.thoi_gian),
                    LastMessageContent = g.OrderByDescending(m => m.thoi_gian).Select(m => m.noi_dung).First(),
                    UnreadCount = g.Count(m => m.nguoi_nhan_id == request.UserId && m.trang_thai == "chua_doc")
                })
                .OrderByDescending(c => c.LastMessageTime)
                .ToListAsync(cancellationToken);

            var partnerIds = conversations.Select(c => c.PartnerId).ToList();

            var partnersInfo = await _context.NguoiDungs
                .AsNoTracking()
                .Where(u => partnerIds.Contains(u.Id))
                .Select(u => new { u.Id, u.ho_ten })
                .ToDictionaryAsync(u => u.Id, cancellationToken);

            var result = conversations.Select(c =>
            {
                var partner = partnersInfo.GetValueOrDefault(c.PartnerId);

                return new ConversationDto
                {
                    PartnerId = c.PartnerId,
                    PartnerName = partner?.ho_ten ?? "Người dùng ẩn danh",
                    LastMessage = c.LastMessageContent,
                    LastMessageTime = c.LastMessageTime,
                    UnreadCount = c.UnreadCount
                };
            }).ToList();

            int count = result.Count;

            return new PaginatedResult<ConversationDto>(result, count, 1, 10);
        }
    }
}