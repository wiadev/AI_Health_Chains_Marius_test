import React, { useState, useEffect } from 'react';
import './TransactionHistory.css';
import { apiService } from '../services/apiService';
import { MdCheckCircle, MdSchedule, MdFilterList } from 'react-icons/md';

const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterByWallet, setFilterByWallet] = useState(false);

  // Fetch transactions from API
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);
      try {
        // Show all transactions by default, filter by wallet only if filterByWallet is true and account exists
        const walletAddress = filterByWallet && account ? account : null;
        const response = await apiService.getTransactions(walletAddress, 20);
        setTransactions(response.transactions || []);
      } catch (err) {
        setError(err.message || 'Failed to fetch transactions');
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [account, filterByWallet]);

  // Format address for display
  const formatAddress = (address) => {
    if (!address) return 'N/A';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  // Format date for display
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (err) {
      return timestamp;
    }
  };

  // Get transaction type styling class
  const getTransactionTypeClass = (type) => {
    const typeLower = type?.toLowerCase().replace(' ', '_') || '';
    if (typeLower.includes('consent')) {
      return 'consent_approval';
    } else if (typeLower.includes('data') || typeLower.includes('access')) {
      return 'data_access';
    }
    return 'consent_approval'; // default
  };

  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading">Loading transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  const handleToggleFilter = () => {
    if (!account) {
      alert('Please connect your wallet to filter transactions');
      return;
    }
    setFilterByWallet(!filterByWallet);
  };

  return (
    <div className="transaction-history-container">
      <div className="transaction-header">
        <h2>Transaction History</h2>
        <div className="transaction-header-controls">
          {account && (
            <button
              className={`filter-toggle-btn ${filterByWallet ? 'active' : ''}`}
              onClick={handleToggleFilter}
              title={filterByWallet ? 'Show all transactions' : 'Filter by my wallet'}
            >
              <MdFilterList />
              {filterByWallet ? 'Show All' : 'Filter by Wallet'}
            </button>
          )}
          {filterByWallet && account && (
            <div className="wallet-filter">
              Filtering for: {formatAddress(account)}
            </div>
          )}
        </div>
      </div>

      <div className="transactions-list">
        {transactions.length === 0 ? (
          <div className="placeholder">
            <p>No transactions found</p>
            {filterByWallet && account && <p>No transactions for the connected wallet</p>}
            {!account && <p>Connect your wallet to filter transactions</p>}
          </div>
        ) : (
          transactions.map((transaction) => (
            <div key={transaction.id} className="transaction-card">
              <div className="transaction-header-info">
                <div>
                  <span className={`transaction-type ${getTransactionTypeClass(transaction.type)}`}>
                    {transaction.type || 'Unknown'}
                  </span>
                </div>
                <span className={`transaction-status ${transaction.status?.toLowerCase() || 'pending'}`}>
                  {transaction.status === 'confirmed' ? <MdCheckCircle /> : <MdSchedule />}
                  <span>{transaction.status || 'Pending'}</span>
                </span>
              </div>
              <div className="transaction-details">
                {transaction.from && (
                  <div className="transaction-detail-item">
                    <span className="transaction-detail-label">From</span>
                    <span className="transaction-detail-value address">{formatAddress(transaction.from)}</span>
                  </div>
                )}
                {transaction.to && (
                  <div className="transaction-detail-item">
                    <span className="transaction-detail-label">To</span>
                    <span className="transaction-detail-value address">{formatAddress(transaction.to)}</span>
                  </div>
                )}
                {transaction.amount !== undefined && (
                  <div className="transaction-detail-item">
                    <span className="transaction-detail-label">Amount</span>
                    <span className="transaction-amount">
                      {transaction.amount} {transaction.currency || 'ETH'}
                    </span>
                  </div>
                )}
                {transaction.timestamp && (
                  <div className="transaction-detail-item">
                    <span className="transaction-detail-label">Date</span>
                    <span className="transaction-timestamp">{formatDate(transaction.timestamp)}</span>
                  </div>
                )}
              </div>
              {transaction.blockchainTxHash && (
                <div className="transaction-detail-item" style={{ marginTop: '0.5rem' }}>
                  <span className="transaction-detail-label">Transaction Hash</span>
                  <span className="transaction-detail-value hash">{formatAddress(transaction.blockchainTxHash)}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;


