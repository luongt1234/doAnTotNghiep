using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.Extensions.Options;

namespace backend.Commands.ThanhToanCommand
{
    public class CreateMomoLinkCommand : IRequest<PaginatedResult<string>>
    {
        public Guid DonHangId { get; set; }
        public decimal SoTien { get; set; }
        public string HoTenKhachHang { get; set; }
    }

    public class CreateMomoLinkCommandHandler : IRequestHandler<CreateMomoLinkCommand, PaginatedResult<string>>
    {
        private readonly AppDbContext _context;
        //private readonly IMapper _mapper;
        private readonly IOptions<MomoConfig> _config;
        private readonly HttpClient _httpClient;

        public CreateMomoLinkCommandHandler(AppDbContext context, IOptions<MomoConfig> config, IHttpClientFactory httpClientFactory)
        {
            _context = context;
            _config = config;
            _httpClient = httpClientFactory.CreateClient();
        }

        public async Task<PaginatedResult<string>> Handle(CreateMomoLinkCommand request, CancellationToken cancellationToken)
        {
            var config = _config.Value;

            var orderId = $"{request.DonHangId}-{DateTime.Now.Ticks}";
            var requestId = Guid.NewGuid().ToString();
            var amount = (long)request.SoTien;
            var orderInfo = $"Thanh toan don hang {request.DonHangId}";

            var thanhToan = new ThanhToan
            {
                Id = Guid.NewGuid(),
                don_hang_id = request.DonHangId,
                phuong_thuc = "vi_dien_tu",
                trang_thai = "cho",
                so_tien = request.SoTien,
                momo_order_id = orderId,
                ngay_thanh_toan = DateTime.Now
            };
            _context.ThanhToans.Add(thanhToan);
            await _context.SaveChangesAsync(cancellationToken);

            var rawHash = $"accessKey={config.AccessKey}&amount={amount}&extraData=&ipnUrl={config.IpnUrl}&orderId={orderId}&orderInfo={orderInfo}&partnerCode={config.PartnerCode}&redirectUrl={config.ReturnUrl}&requestId={requestId}&requestType=captureWallet";
            var signature = MomoSecurity.ComputeHmacSha256(rawHash, config.SecretKey);

            var message = new
            {
                partnerCode = config.PartnerCode,
                partnerName = "Nong San Clean",
                storeId = "MomoStore",
                requestId = requestId,
                amount = amount,
                orderId = orderId,
                orderInfo = orderInfo,
                redirectUrl = config.ReturnUrl,
                ipnUrl = config.IpnUrl,
                lang = "vi",
                extraData = "",
                requestType = "captureWallet",
                signature = signature
            };

            var response = await _httpClient.PostAsJsonAsync(config.Endpoint, message);
            var jsonResponse = await response.Content.ReadFromJsonAsync<MomoCreateLinkResponse>();

            if (jsonResponse.resultCode == 0)
            {
                return new PaginatedResult<string>(new List<string> { jsonResponse.payUrl }, 1, 1, 1);
            }

            throw new Exception($"Momo Error: {jsonResponse.message}");
        }
    }
}
