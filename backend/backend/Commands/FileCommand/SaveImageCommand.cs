using DoAnTotNghiep.Data;
using MediatR;

namespace backend.Commands.FileCommand
{
    public record SaveImageCommand : IRequest<string>
    {
        public IFormFile File { get; set; }
        //public Guid spdId { get; set; }
    }

    public class SaveImageCommandHandler : IRequestHandler<SaveImageCommand, string>
    {
        private readonly IWebHostEnvironment _webHostEnvironment;
        //private readonly AppDbContext _context;
        //private readonly IMapper _mapper;
        public SaveImageCommandHandler(IWebHostEnvironment webHostEnvironment, AppDbContext context)
        {
            _webHostEnvironment = webHostEnvironment;
            //_context = context;
        }
        public async Task<string> Handle(SaveImageCommand request, CancellationToken cancellationToken)
        {
            if (request.File == null || request.File.Length == 0)
            {
                throw new ArgumentException("File không được trống.");
            }

            string uploadsFolder = Path.Combine(_webHostEnvironment.WebRootPath, "uploads", "images");

            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            string fileExtension = Path.GetExtension(request.File.FileName);
            string uniqueFileName = Guid.NewGuid().ToString() + fileExtension;

            string filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await request.File.CopyToAsync(stream, cancellationToken);
            }

            string webPath = $"/uploads/images/{uniqueFileName}";

            return webPath;
        }
    }
}
