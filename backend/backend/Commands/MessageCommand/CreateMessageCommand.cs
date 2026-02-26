using AutoMapper;
using backend.DTOs;
using backend.Services.Interfaces;
using DoAnTotNghiep.Data;
using MediatR;

namespace backend.Commands.MessageCommand
{
    // Giả định PaginatedResult<T> tồn tại trong DTOs
    // Bạn cần định nghĩa class này nếu chưa có.
    public class PaginatedResult<T>
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 1; // Mặc định là 1 vì chỉ trả về 1 item
        public int TotalPages { get; set; } = 1;
        public int TotalCount { get; set; } = 1;
        public List<T> Data { get; set; }
    }

    // Cập nhật kiểu trả về thành PaginatedResult<TinNhanDto>
    public record CreateMessageCommand : IRequest<PaginatedResult<TinNhanDto>>
    {
        public Guid user_id { get; set; } // Đã sửa tên biến theo chuẩn
        public Guid receiver_id { get; set; } // Đã sửa tên biến theo chuẩn
        public string noi_dung { get; set; }
    }
    public class CreateMessageCommandHandler : IRequestHandler<CreateMessageCommand, PaginatedResult<TinNhanDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        private readonly IChatService _chatService;

        public CreateMessageCommandHandler(
            AppDbContext context,
            IMapper mapper,
            IChatService chatService)
        {
            _context = context;
            _mapper = mapper;
            _chatService = chatService;
        }

        public async Task<PaginatedResult<TinNhanDto>> Handle(CreateMessageCommand request, CancellationToken cancellationToken)
        {
            var newMessage = new TinNhan
            {
                Id = Guid.NewGuid(),
                nguoi_gui_id = request.user_id,
                nguoi_nhan_id = request.receiver_id,
                noi_dung = request.noi_dung,
                thoi_gian = DateTime.Now,
                trang_thai = "chua_doc"
            };

            _context.TinNhans.Add(newMessage);
            await _context.SaveChangesAsync(cancellationToken);

            await _context.Entry(newMessage)
                .Reference(x => x.NguoiGui)
                .LoadAsync(cancellationToken);
            await _context.Entry(newMessage)
                .Reference(x => x.NguoiNhan)
                .LoadAsync(cancellationToken);

            var messageDto = _mapper.Map<TinNhanDto>(newMessage);

            await _chatService.GuiTinNhanRealtimeAsync(
                request.receiver_id.ToString(),
                messageDto
            );

            return new PaginatedResult<TinNhanDto>
            {
                Data = new List<TinNhanDto> { messageDto },
                PageNumber = 1,
                PageSize = 1,
                TotalCount = 1,
                TotalPages = 1
            };
        }
    }
}