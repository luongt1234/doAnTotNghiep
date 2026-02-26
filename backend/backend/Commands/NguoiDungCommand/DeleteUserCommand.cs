using DoAnTotNghiep.Data;
using MediatR;

public record DeleteUserCommand(Guid Id) : IRequest<bool>;

public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand, bool>
{
    private readonly AppDbContext _context;
    public DeleteUserCommandHandler(AppDbContext context) => _context = context;

    public async Task<bool> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _context.NguoiDungs.FindAsync(request.Id);
        if (user == null)
            return false;

        _context.NguoiDungs.Remove(user);
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}
