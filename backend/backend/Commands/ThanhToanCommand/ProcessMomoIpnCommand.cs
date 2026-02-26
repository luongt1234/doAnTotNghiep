using backend.DTOs;
using backend.Models;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace backend.Commands.ThanhToanCommand
{
    public class ProcessMomoIpnCommand : IRequest<bool> // Trả về true/false
    {
        // Map property này khớp với JSON MoMo gửi về
        public MomoIpnRequest Data { get; set; }
    }

    public class ProcessMomoIpnCommandHandler : IRequestHandler<ProcessMomoIpnCommand, bool>
    {
        private readonly AppDbContext _context;
        private readonly IOptions<MomoConfig> _config;

        public ProcessMomoIpnCommandHandler(AppDbContext context, IOptions<MomoConfig> config)
        {
            _context = context;
            _config = config;
        }

        public async Task<bool> Handle(ProcessMomoIpnCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var data = request.Data;
                var config = _config.Value;

                var rawHash = $"accessKey={config.AccessKey}&amount={data.Amount}&extraData={data.ExtraData}&message={data.Message}&orderId={data.OrderId}&orderInfo={data.OrderInfo}&orderType={data.OrderType}&partnerCode={data.PartnerCode}&payType={data.PayType}&requestId={data.RequestId}&responseTime={data.ResponseTime}&resultCode={data.ResultCode}&transId={data.TransId}";

                var checkSignature = MomoSecurity.ComputeHmacSha256(rawHash, config.SecretKey);
                if (checkSignature != data.Signature)
                {
                    return false;
                }

                var thanhToan = await _context.ThanhToans.FirstOrDefaultAsync(x => x.momo_order_id == data.OrderId, cancellationToken);
                if (thanhToan == null)
                    return false;

                if (thanhToan.trang_thai == "thanh_cong")
                    return true;

                if (data.ResultCode == 0)
                {
                    using var transaction = await _context.Database.BeginTransactionAsync();
                    try
                    {
                        thanhToan.trang_thai = "thanh_cong";
                        thanhToan.ma_giao_dich_momo = data.TransId.ToString();
                        thanhToan.ngay_thanh_toan = DateTime.Now;
                        var donHang = await _context.DonHangs.FindAsync(thanhToan.don_hang_id, cancellationToken);
                        if (donHang != null)
                        {
                            donHang.trang_thai = "dang_giao";
                            var nongDan = await _context.NguoiDungs.FindAsync(donHang.nguoi_ban_id, cancellationToken);
                            if (nongDan != null)
                            {
                                nongDan.so_du_cho_xu_ly += (decimal)data.Amount;
                                var viLog = new ViGiaoDich
                                {
                                    id = Guid.NewGuid(),
                                    user_id = nongDan.Id,
                                    so_tien = (decimal)data.Amount,
                                    loai_giao_dich = "nhan_tien_ban_hang",
                                    trang_thai = "tam_giu",
                                    mo_ta = $"Thu hộ đơn hàng #{donHang.Id}",
                                    lien_ket_id = donHang.Id,
                                    ngay_tao = DateTime.Now
                                };
                                _context.ViGiaoDich.Add(viLog);
                            }
                        }

                        await _context.SaveChangesAsync();
                        await transaction.CommitAsync();
                    }
                    catch
                    {
                        await transaction.RollbackAsync();
                        return false;
                    }
                }
                else
                {
                    thanhToan.trang_thai = "that_bai";
                    await _context.SaveChangesAsync();
                }

                return true;
            }
            catch (Exception ex)
            {
                return false;
            }
        }
    }
}
