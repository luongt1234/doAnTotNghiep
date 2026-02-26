using Application.Blockchain;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore; // Cần thiết cho các truy vấn DB

using Nethereum.Web3;
using Nethereum.Web3.Accounts;

namespace backend.Commands.NhatKiSanPhamCommand
{
    // Cần thêm using Domain.Entities;

    public class CreateTrackingLogCommand : IRequest<bool>
    {
        public Guid SanPhamId { get; set; }
        public string HanhDong { get; set; } // Phải là 'dang_ky_lo_hang', 'bat_dau_canh_tac', ...
        public string MoTa { get; set; }
        public string HinhAnhUrl { get; set; } = "";
        public Guid NguoiThucHienId { get; set; }
        public int? SoLuong { get; set; }
        public int? Gia { get; set; }
    }

    public class CreateTrackingLogCommandHandle : IRequestHandler<CreateTrackingLogCommand, bool>
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        // Định nghĩa chuỗi quy trình 6 bước
        private static readonly string[] QuyTrinh6Buoc = new[] {
            "dang_ky_lo_hang", "bat_dau_canh_tac", "quan_ly_sinh_truong",
            "hoan_tat_thu_hoach", "so_che_dong_goi", "xuat_kho_chot_gia"
        };

        public CreateTrackingLogCommandHandle(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        public async Task<bool> Handle(CreateTrackingLogCommand request, CancellationToken cancellationToken)
        {
            var newLog = new NhatKySanPham
            {
                id = Guid.NewGuid(),
                san_pham_id = request.SanPhamId,
                hanh_dong = request.HanhDong,
                mo_ta = request.MoTa,
                hinh_anh = request.HinhAnhUrl,
                nguoi_thuc_hien_id = request.NguoiThucHienId,
                thoi_gian = DateTime.Now,
                tx_hash = "Pending..."
            };

            var lastLog = await _context.NhatKySanPhams
                                        .Where(nk => nk.san_pham_id == request.SanPhamId)
                                        .OrderByDescending(nk => nk.thoi_gian)
                                        .FirstOrDefaultAsync(cancellationToken);

            int currentStepIndex = Array.IndexOf(QuyTrinh6Buoc, request.HanhDong);
            int lastStepIndex = lastLog == null ? -1 : Array.IndexOf(QuyTrinh6Buoc, lastLog.hanh_dong);

            if (currentStepIndex == -1)
            {
                return false;
            }
            if (lastLog == null && request.HanhDong != "dang_ky_lo_hang")
            {
                return false;
            }
            if (lastLog != null && currentStepIndex != lastStepIndex + 1 && request.HanhDong != "quan_ly_sinh_truong")
            {
                if (lastLog.hanh_dong == "quan_ly_sinh_truong" && request.HanhDong == "quan_ly_sinh_truong")
                {

                }
                else if (currentStepIndex != lastStepIndex + 1)
                {
                    return false;
                }
            }

            _context.NhatKySanPhams.Add(newLog);
            await _context.SaveChangesAsync(cancellationToken);

            try
            {
                var rpcUrl = _config["BlockchainSettings:RpcUrl"];
                var privateKey = _config["BlockchainSettings:PrivateKey"];
                var contractAddress = _config["BlockchainSettings:ContractAddress"];

                var account = new Account(privateKey);
                var web3 = new Web3(account, rpcUrl);

                var addLogMsg = new AddLogFunction
                {
                    ProductId = request.SanPhamId.ToString(),
                    Action = request.HanhDong,
                    Details = request.MoTa,

                    Gas = new System.Numerics.BigInteger(500000)
                };

                var contractHandler = web3.Eth.GetContractHandler(contractAddress);
                var transactionReceipt = await contractHandler.SendRequestAndWaitForReceiptAsync(addLogMsg, cancellationToken);

                if (transactionReceipt.Status.Value == 1)
                {
                    newLog.tx_hash = transactionReceipt.TransactionHash;

                    if (request.HanhDong == "xuat_kho_chot_gia")
                    {
                        var sanPhamDang = await _context.SanPhamDangs
                                                        .FirstOrDefaultAsync(s => s.id == request.SanPhamId, cancellationToken);
                        if (sanPhamDang != null)
                        {
                            var sanPhamChung = _context.SanPhamChungs.FirstOrDefaultAsync(x => x.Id == sanPhamDang.Spc_id, cancellationToken);
                            sanPhamDang.tinh_trang = "con_hang";
                            sanPhamDang.so_luong = request.SoLuong.Value;
                            sanPhamDang.gia = request.Gia.Value;
                            _context.SanPhamDangs.Update(sanPhamDang);
                        }
                    }

                    await _context.SaveChangesAsync(cancellationToken);
                    return true;
                }
                else
                {
                    newLog.tx_hash = $"Failed: Tx {transactionReceipt.TransactionHash} - Check on Etherscan for details";
                    await _context.SaveChangesAsync(cancellationToken);
                    return false;
                }
            }
            catch (Exception ex)
            {
                newLog.tx_hash = $"System Error: {ex.GetType().Name} - {ex.Message.Substring(0, Math.Min(ex.Message.Length, 200))}";
                await _context.SaveChangesAsync(cancellationToken);
                return false;
            }
        }
    }
}