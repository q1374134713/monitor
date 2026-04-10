import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark">
      <div className="container-fluid">
        <a className="navbar-brand" href="#">
          JZhu Trading
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav">
            <li className="nav-item">
              <a className="nav-link active" aria-current="page" href="#">
                K线回测
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                策略管理
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                实时监控
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                账户管理
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
