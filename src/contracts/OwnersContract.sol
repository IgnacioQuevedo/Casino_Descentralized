// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract OwnersContract {
    mapping(address => bool) public owners;

    constructor() {
        owners[msg.sender] = true;
    }

    function isOwner(address _owner) public view returns (bool) {
        return owners[_owner];
    }

    function addOwner(address _owner) external {
        owners[_owner] = true;
    }

}
