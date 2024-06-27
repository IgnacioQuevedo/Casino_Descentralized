//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "../interfaces/IERC721TokenReceiver.sol";

contract ERC721Receiver is IERC721TokenReceiver {
    function onERC721Received(
        address operator,
        address from,
        uint256 tokenId,
        bytes calldata data
    ) external pure override returns (bytes4) {
        return IERC721TokenReceiver.onERC721Received.selector;
    }
}
