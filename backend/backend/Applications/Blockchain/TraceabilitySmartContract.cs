using Nethereum.ABI.FunctionEncoding.Attributes;
using Nethereum.Contracts;

namespace Application.Blockchain
{
    [Function("addLog")]
    public class AddLogFunction : FunctionMessage
    {
        [Parameter("string", "_productId", 1)]
        public string ProductId { get; set; }

        [Parameter("string", "_action", 2)]
        public string Action { get; set; }

        [Parameter("string", "_details", 3)]
        public string Details { get; set; }
    }
}