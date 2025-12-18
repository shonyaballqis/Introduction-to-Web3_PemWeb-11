document.addEventListener('DOMContentLoaded', () => {
    const connectButton = document.getElementById('connectButton');
    const statusMessage = document.getElementById('status-message');
    const globalStatus = document.getElementById('global-status');
    const walletInfo = document.getElementById('wallet-info');
    const addressDisplay = document.getElementById('address-display');
    const networkDisplay = document.getElementById('network-display');
    const balanceDisplay = document.getElementById('balance-display');

    const hasEthereum = typeof window.ethereum !== 'undefined';
    const networks = {
        '0x1': 'Ethereum Mainnet',
        '0xaa36a7': 'Sepolia Testnet',
        '0x5': 'Goerli Testnet',
        '0x89': 'Polygon Mainnet'
    };

    const formatEth = (hexWei) => {
        try {
            const wei = BigInt(hexWei);
            const eth = Number(wei) / 1e18;
            return `${eth.toFixed(4)} ETH`;
        } catch (_) {
            return '—';
        }
    };

    const setStatus = (text, type = '') => {
        statusMessage.textContent = text;
        statusMessage.className = type ? `status-message ${type}` : 'status-message';
    };

    const setGlobal = (connected) => {
        globalStatus.textContent = connected ? 'Wallet terhubung' : 'Wallet belum terhubung';
        globalStatus.className = connected
            ? 'wallet-status status-connected'
            : 'wallet-status status-disconnected';
    };

    const showConnected = (address) => {
        addressDisplay.textContent = address;
        walletInfo.classList.remove('hidden');
        connectButton.textContent = 'Wallet Terhubung';
        connectButton.disabled = true;
        setGlobal(true);
        setStatus('Wallet berhasil terhubung.', 'success');
    };

    const reset = (message) => {
        walletInfo.classList.add('hidden');
        addressDisplay.textContent = '';
        networkDisplay.textContent = '';
        balanceDisplay.textContent = '';
        connectButton.textContent = 'Connect MetaMask Wallet';
        connectButton.disabled = !hasEthereum;
        setGlobal(false);
        setStatus(message || 'Wallet belum terhubung.', hasEthereum ? '' : 'error');
    };

    const updateNetwork = async () => {
        if (!hasEthereum) return;
        try {
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            networkDisplay.textContent = networks[chainId] || `Network (${chainId})`;
        } catch (error) {
            networkDisplay.textContent = 'Gagal memuat jaringan';
            console.error('Error getting chainId:', error);
        }
    };

    const updateBalance = async (address) => {
        if (!hasEthereum || !address) return;
        try {
            const balance = await window.ethereum.request({
                method: 'eth_getBalance',
                params: [address, 'latest']
            });
            balanceDisplay.textContent = formatEth(balance);
        } catch (error) {
            balanceDisplay.textContent = 'Gagal memuat saldo';
            console.error('Error getting balance:', error);
        }
    };

    const connectWallet = async () => {
        if (!hasEthereum) {
            reset('MetaMask tidak ditemukan. Silakan pasang ekstensi terlebih dahulu.');
            return;
        }

        try {
            setStatus('Meminta izin koneksi...');
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            if (!accounts || accounts.length === 0) throw new Error('Tidak ada akun yang dipilih.');
            showConnected(accounts[0]);
            await updateNetwork();
            await updateBalance(accounts[0]);
        } catch (error) {
            const userRejected = error && error.code === 4001;
            setStatus(userRejected ? 'Permintaan koneksi ditolak.' : `Gagal terhubung: ${error.message}`, 'error');
            reset();
        }
    };

    const handleAccountsChanged = (accounts) => {
        if (!accounts || accounts.length === 0) {
            reset('Wallet terputus atau Anda logout dari MetaMask.');
            connectButton.disabled = !hasEthereum;
            return;
        }
        showConnected(accounts[0]);
        updateNetwork();
        updateBalance(accounts[0]);
        setStatus('Akun wallet aktif diperbarui.', 'success');
    };

    const registerEvents = () => {
        if (!hasEthereum) return;
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', () => window.location.reload());
    };

    connectButton.addEventListener('click', connectWallet);
    registerEvents();
    reset(hasEthereum ? 'Wallet belum terhubung.' : 'MetaMask tidak ditemukan. Silakan pasang ekstensi terlebih dahulu.');
});