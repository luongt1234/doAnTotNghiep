from django.db import models

class PriceDataset(models.Model):
    # Map với VIEW SQL
    spc_id = models.CharField(primary_key=True, max_length=36)
    ten_san_pham = models.CharField(max_length=200)
    ngay = models.DateField()
    gia_trung_binh_ngay = models.DecimalField(max_digits=18, decimal_places=2)
    tong_san_luong_ngay = models.IntegerField()
    so_luong_don = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'view_dataset_phan_tich_gia'

class DanhMuc(models.Model):
    id = models.CharField(primary_key=True, max_length=36)
    loai = models.CharField(max_length=50)
    ma_gia_tri = models.CharField(max_length=100)
    ten_hien_thi = models.CharField(max_length=100)
    thu_tu = models.IntegerField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'danh_muc'

class SanPhamChung(models.Model):
    id = models.CharField(primary_key=True, max_length=36)
    ten_san_pham = models.CharField(max_length=200)
    don_vi = models.ForeignKey(DanhMuc, models.DO_NOTHING)
    loai = models.ForeignKey(DanhMuc, models.DO_NOTHING, related_name='sanphamchung_loai_set', blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'san_pham_chung'

class SanPhamDang(models.Model):
    id = models.CharField(primary_key=True, max_length=36)
    spc = models.ForeignKey(SanPhamChung, models.DO_NOTHING)
    gia = models.DecimalField(max_digits=18, decimal_places=2)
    ngay_dang = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'san_pham_dang'

class DonHang(models.Model):
    id = models.CharField(primary_key=True, max_length=36)
    ngay_tao = models.DateTimeField(blank=True, null=True)
    tong_tien = models.DecimalField(max_digits=18, decimal_places=2)
    trang_thai = models.CharField(max_length=9)

    class Meta:
        managed = False
        db_table = 'don_hang'

class ChiTietDonHang(models.Model):
    id = models.CharField(primary_key=True, max_length=36)
    don_hang = models.ForeignKey(DonHang, models.DO_NOTHING)
    spd = models.ForeignKey(SanPhamDang, models.DO_NOTHING)
    so_luong = models.IntegerField()
    don_gia = models.DecimalField(max_digits=18, decimal_places=2)

    class Meta:
        managed = False
        db_table = 'chi_tiet_don_hang'